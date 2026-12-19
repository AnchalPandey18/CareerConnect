import { query, withTransaction } from "../pool.js";

const formatJobRow = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        title: row.title,
        description: row.description,
        requirements: Array.isArray(row.requirements) ? row.requirements.filter(Boolean) : [],
        salary: Number(row.salary),
        experienceLevel: row.experience_level,
        location: row.location,
        jobType: row.job_type,
        position: row.position,
        isActive: row.is_active,
        createdBy: row.created_by,
        createdAt: row.created_at,
        applicantCount: Number(row.applicant_count ?? 0),
        isSaved: Boolean(row.is_saved),
        isApplied: Boolean(row.is_applied),
        company: {
            id: row.company_id,
            name: row.company_name,
            description: row.company_description || "",
            website: row.company_website || "",
            location: row.company_location || "",
            logo: row.company_logo || "",
            isVerified: Boolean(row.company_verified),
        },
        ...(row.match_percentage !== undefined
            ? {
                  matchPercentage: Number(row.match_percentage),
                  matchedSkills: Array.isArray(row.matched_skills)
                      ? row.matched_skills.filter(Boolean)
                      : [],
              }
            : {}),
    };
};

export const createJob = async ({
    title,
    description,
    requirements = [],
    salary,
    experienceLevel,
    location,
    jobType,
    position,
    companyId,
    createdBy,
}) => {
    return withTransaction(async (client) => {
        const { rows } = await client.query(
            `INSERT INTO jobs (
                title, description, salary, experience_level, location,
                job_type, position, company_id, created_by
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
            [
                title,
                description,
                salary,
                experienceLevel,
                location,
                jobType,
                position,
                companyId,
                createdBy,
            ]
        );
        const job = rows[0];

        const cleanedSkills = [...new Set(requirements.map((s) => s.trim()).filter(Boolean))];
        for (const skillName of cleanedSkills) {
            const skillRes = await client.query(
                `INSERT INTO skills (name)
                 VALUES ($1)
                 ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
                 RETURNING id`,
                [skillName]
            );
            await client.query(
                `INSERT INTO job_skills (job_id, skill_id)
                 VALUES ($1, $2)
                 ON CONFLICT DO NOTHING`,
                [job.id, skillRes.rows[0].id]
            );
        }

        return findJobById(job.id, createdBy, client);
    });
};

export const findAllJobs = async ({
    keyword = "",
    location = "",
    jobType = "",
    minSalary,
    maxSalary,
    maxExperience,
    page = 1,
    limit = 12,
    userId = null,
}) => {
    const conditions = ["j.is_active = TRUE"];
    const params = [];
    let idx = 1;

    const trimmedKeyword = keyword.trim();
    if (trimmedKeyword) {
        conditions.push(
            `(j.search_vector @@ plainto_tsquery('english', $${idx}) OR j.title ILIKE $${idx + 1} OR j.description ILIKE $${idx + 1} OR c.name ILIKE $${idx + 1})`
        );
        params.push(trimmedKeyword, `%${trimmedKeyword}%`);
        idx += 2;
    }

    if (location.trim()) {
        conditions.push(`j.location ILIKE $${idx++}`);
        params.push(`%${location.trim()}%`);
    }

    if (jobType.trim()) {
        conditions.push(`LOWER(j.job_type) = LOWER($${idx++})`);
        params.push(jobType.trim());
    }

    if (minSalary !== undefined && minSalary !== "" && !Number.isNaN(Number(minSalary))) {
        conditions.push(`j.salary >= $${idx++}`);
        params.push(Number(minSalary));
    }

    if (maxSalary !== undefined && maxSalary !== "" && !Number.isNaN(Number(maxSalary))) {
        conditions.push(`j.salary <= $${idx++}`);
        params.push(Number(maxSalary));
    }

    if (maxExperience !== undefined && maxExperience !== "" && !Number.isNaN(Number(maxExperience))) {
        conditions.push(`j.experience_level <= $${idx++}`);
        params.push(Number(maxExperience));
    }

    const whereClause = `WHERE ${conditions.join(" AND ")}`;

    const countResult = await query(
        `SELECT COUNT(*) AS total
         FROM jobs j
         JOIN companies c ON c.id = j.company_id
         ${whereClause}`,
        params
    );
    const total = Number(countResult.rows[0].total);

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
    const offset = (safePage - 1) * safeLimit;

    const userIdParamIdx = idx++;
    params.push(userId);
    const limitParamIdx = idx++;
    params.push(safeLimit);
    const offsetParamIdx = idx++;
    params.push(offset);

    const { rows } = await query(
        `SELECT j.*,
                c.name AS company_name,
                c.description AS company_description,
                c.website AS company_website,
                c.location AS company_location,
                c.logo_url AS company_logo,
                c.is_verified AS company_verified,
                COALESCE(ARRAY_AGG(DISTINCT s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS requirements,
                COUNT(DISTINCT a.id) AS applicant_count,
                CASE WHEN $${userIdParamIdx}::INT IS NOT NULL
                     THEN EXISTS(SELECT 1 FROM saved_jobs sj WHERE sj.job_id = j.id AND sj.user_id = $${userIdParamIdx}::INT)
                     ELSE FALSE END AS is_saved,
                CASE WHEN $${userIdParamIdx}::INT IS NOT NULL
                     THEN EXISTS(SELECT 1 FROM applications ap WHERE ap.job_id = j.id AND ap.applicant_id = $${userIdParamIdx}::INT)
                     ELSE FALSE END AS is_applied
         FROM jobs j
         JOIN companies c ON c.id = j.company_id
         LEFT JOIN job_skills js ON js.job_id = j.id
         LEFT JOIN skills s ON s.id = js.skill_id
         LEFT JOIN applications a ON a.job_id = j.id
         ${whereClause}
         GROUP BY j.id, c.id
         ORDER BY j.created_at DESC
         LIMIT $${limitParamIdx} OFFSET $${offsetParamIdx}`,
        params
    );

    return {
        jobs: rows.map(formatJobRow),
        pagination: {
            total,
            page: safePage,
            limit: safeLimit,
            totalPages: Math.max(1, Math.ceil(total / safeLimit)),
        },
    };
};

export const findJobById = async (jobId, userId = null, dbClient = null) => {
    const runner = dbClient ? dbClient.query.bind(dbClient) : query;
    const { rows } = await runner(
        `SELECT j.*,
                c.name AS company_name,
                c.description AS company_description,
                c.website AS company_website,
                c.location AS company_location,
                c.logo_url AS company_logo,
                c.is_verified AS company_verified,
                COALESCE(ARRAY_AGG(DISTINCT s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS requirements,
                COUNT(DISTINCT a.id) AS applicant_count,
                CASE WHEN $2::INT IS NOT NULL
                     THEN EXISTS(SELECT 1 FROM saved_jobs sj WHERE sj.job_id = j.id AND sj.user_id = $2::INT)
                     ELSE FALSE END AS is_saved,
                CASE WHEN $2::INT IS NOT NULL
                     THEN EXISTS(SELECT 1 FROM applications ap WHERE ap.job_id = j.id AND ap.applicant_id = $2::INT)
                     ELSE FALSE END AS is_applied
         FROM jobs j
         JOIN companies c ON c.id = j.company_id
         LEFT JOIN job_skills js ON js.job_id = j.id
         LEFT JOIN skills s ON s.id = js.skill_id
         LEFT JOIN applications a ON a.job_id = j.id
         WHERE j.id = $1
         GROUP BY j.id, c.id`,
        [jobId, userId]
    );
    return formatJobRow(rows[0]);
};

export const findJobsByRecruiter = async (recruiterId) => {
    const { rows } = await query(
        `SELECT j.*,
                c.name AS company_name,
                c.description AS company_description,
                c.website AS company_website,
                c.location AS company_location,
                c.logo_url AS company_logo,
                c.is_verified AS company_verified,
                COALESCE(ARRAY_AGG(DISTINCT s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS requirements,
                COUNT(DISTINCT a.id) AS applicant_count,
                FALSE AS is_saved,
                FALSE AS is_applied
         FROM jobs j
         JOIN companies c ON c.id = j.company_id
         LEFT JOIN job_skills js ON js.job_id = j.id
         LEFT JOIN skills s ON s.id = js.skill_id
         LEFT JOIN applications a ON a.job_id = j.id
         WHERE j.created_by = $1
         GROUP BY j.id, c.id
         ORDER BY j.created_at DESC`,
        [recruiterId]
    );
    return rows.map(formatJobRow);
};

export const deleteJobById = async (jobId, recruiterId) => {
    const { rowCount } = await query(
        `DELETE FROM jobs WHERE id = $1 AND created_by = $2`,
        [jobId, recruiterId]
    );
    return rowCount > 0;
};

/**
 * Pure SQL skill-based job recommendations with match percentage.
 */
export const findRecommendedJobsForUser = async (userId, limit = 6) => {
    const { rows } = await query(
        `WITH user_skill_set AS (
            SELECT skill_id FROM user_skills WHERE user_id = $1
        ),
        job_skill_stats AS (
            SELECT j.id AS job_id,
                   COUNT(DISTINCT js.skill_id) AS total_skills,
                   COUNT(DISTINCT uss.skill_id) AS matched_count,
                   ARRAY_AGG(DISTINCT s.name) FILTER (WHERE uss.skill_id IS NOT NULL) AS matched_skills
            FROM jobs j
            JOIN job_skills js ON js.job_id = j.id
            JOIN skills s ON s.id = js.skill_id
            LEFT JOIN user_skill_set uss ON uss.skill_id = js.skill_id
            WHERE j.is_active = TRUE
            GROUP BY j.id
        )
        SELECT j.*,
               c.name AS company_name,
               c.description AS company_description,
               c.website AS company_website,
               c.location AS company_location,
               c.logo_url AS company_logo,
               c.is_verified AS company_verified,
               COALESCE(ARRAY_AGG(DISTINCT s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS requirements,
               COUNT(DISTINCT a.id) AS applicant_count,
               EXISTS(SELECT 1 FROM saved_jobs sj WHERE sj.job_id = j.id AND sj.user_id = $1) AS is_saved,
               EXISTS(SELECT 1 FROM applications ap WHERE ap.job_id = j.id AND ap.applicant_id = $1) AS is_applied,
               ROUND((jss.matched_count::NUMERIC / NULLIF(jss.total_skills, 0)) * 100) AS match_percentage,
               COALESCE(jss.matched_skills, '{}') AS matched_skills
        FROM job_skill_stats jss
        JOIN jobs j ON j.id = jss.job_id
        JOIN companies c ON c.id = j.company_id
        LEFT JOIN job_skills js ON js.job_id = j.id
        LEFT JOIN skills s ON s.id = js.skill_id
        LEFT JOIN applications a ON a.job_id = j.id
        WHERE jss.matched_count > 0
        GROUP BY j.id, c.id, jss.matched_count, jss.total_skills, jss.matched_skills
        ORDER BY match_percentage DESC, j.created_at DESC
        LIMIT $2`,
        [userId, limit]
    );
    return rows.map(formatJobRow);
};

export const toggleSavedJob = async (userId, jobId) => {
    const existing = await query(
        `SELECT 1 FROM saved_jobs WHERE user_id = $1 AND job_id = $2`,
        [userId, jobId]
    );
    if (existing.rows.length > 0) {
        await query(`DELETE FROM saved_jobs WHERE user_id = $1 AND job_id = $2`, [userId, jobId]);
        return { saved: false };
    }
    await query(`INSERT INTO saved_jobs (user_id, job_id) VALUES ($1, $2)`, [userId, jobId]);
    return { saved: true };
};

export const findSavedJobsByUser = async (userId) => {
    const { rows } = await query(
        `SELECT j.*,
                c.name AS company_name,
                c.description AS company_description,
                c.website AS company_website,
                c.location AS company_location,
                c.logo_url AS company_logo,
                c.is_verified AS company_verified,
                COALESCE(ARRAY_AGG(DISTINCT s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS requirements,
                COUNT(DISTINCT a.id) AS applicant_count,
                TRUE AS is_saved,
                EXISTS(SELECT 1 FROM applications ap WHERE ap.job_id = j.id AND ap.applicant_id = $1) AS is_applied
         FROM saved_jobs sj
         JOIN jobs j ON j.id = sj.job_id
         JOIN companies c ON c.id = j.company_id
         LEFT JOIN job_skills js ON js.job_id = j.id
         LEFT JOIN skills s ON s.id = js.skill_id
         LEFT JOIN applications a ON a.job_id = j.id
         WHERE sj.user_id = $1
         GROUP BY j.id, c.id, sj.created_at
         ORDER BY sj.created_at DESC`,
        [userId]
    );
    return rows.map(formatJobRow);
};
