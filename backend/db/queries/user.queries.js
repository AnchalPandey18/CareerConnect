import { query, withTransaction } from "../pool.js";

const formatUserRow = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        fullname: row.fullname,
        email: row.email,
        phoneNumber: row.phone_number,
        role: row.role,
        isVerified: row.is_verified,
        createdAt: row.created_at,
        profile: {
            bio: row.bio || "",
            skills: Array.isArray(row.skills) ? row.skills.filter(Boolean) : [],
            profilePhoto: row.profile_photo_url || "",
            resume: row.resume_url ? `/api/v1/user/resume/${row.id}` : "",
            resumeOriginalName: row.resume_original_name || "",
        },
    };
};

export const findUserByEmail = async (email) => {
    const { rows } = await query(
        `SELECT u.*,
                COALESCE(ARRAY_AGG(s.name ORDER BY s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS skills
         FROM users u
         LEFT JOIN user_skills us ON us.user_id = u.id
         LEFT JOIN skills s ON s.id = us.skill_id
         WHERE LOWER(u.email) = LOWER($1)
         GROUP BY u.id`,
        [email]
    );
    if (rows.length === 0) return null;
    return {
        passwordHash: rows[0].password_hash,
        user: formatUserRow(rows[0]),
    };
};

export const findUserProfileById = async (userId) => {
    const { rows } = await query(
        `SELECT u.*,
                COALESCE(ARRAY_AGG(s.name ORDER BY s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS skills
         FROM users u
         LEFT JOIN user_skills us ON us.user_id = u.id
         LEFT JOIN skills s ON s.id = us.skill_id
         WHERE u.id = $1
         GROUP BY u.id`,
        [userId]
    );
    return formatUserRow(rows[0]);
};

export const createUser = async ({
    fullname,
    email,
    phoneNumber,
    passwordHash,
    role,
    isVerified = false,
    profilePhotoUrl = "",
    profilePhotoPublicId = "",
}) => {
    const { rows } = await query(
        `INSERT INTO users (
            fullname, email, phone_number, password_hash, role, is_verified,
            profile_photo_url, profile_photo_public_id
         )
         VALUES ($1, LOWER($2), $3, $4, $5, $6, $7, $8)
         RETURNING id, fullname, email, phone_number, role, is_verified, bio,
                   profile_photo_url, resume_url, resume_original_name, created_at`,
        [
            fullname,
            email,
            phoneNumber,
            passwordHash,
            role,
            isVerified,
            profilePhotoUrl,
            profilePhotoPublicId,
        ]
    );
    return formatUserRow({ ...rows[0], skills: [] });
};

export const updateUserProfile = async (
    userId,
    { fullname, email, phoneNumber, bio, skills, resumeUrl, resumePublicId, resumeOriginalName }
) => {
    return withTransaction(async (client) => {
        const fields = [];
        const values = [];
        let idx = 1;

        if (fullname !== undefined) {
            fields.push(`fullname = $${idx++}`);
            values.push(fullname);
        }
        if (email !== undefined) {
            fields.push(`email = LOWER($${idx++})`);
            values.push(email);
        }
        if (phoneNumber !== undefined) {
            fields.push(`phone_number = $${idx++}`);
            values.push(phoneNumber);
        }
        if (bio !== undefined) {
            fields.push(`bio = $${idx++}`);
            values.push(bio);
        }
        if (resumeUrl !== undefined) {
            fields.push(`resume_url = $${idx++}`);
            values.push(resumeUrl);
        }
        if (resumePublicId !== undefined) {
            fields.push(`resume_public_id = $${idx++}`);
            values.push(resumePublicId);
        }
        if (resumeOriginalName !== undefined) {
            fields.push(`resume_original_name = $${idx++}`);
            values.push(resumeOriginalName);
        }

        if (fields.length > 0) {
            values.push(userId);
            await client.query(
                `UPDATE users SET ${fields.join(", ")} WHERE id = $${idx}`,
                values
            );
        }

        if (Array.isArray(skills)) {
            await client.query(`DELETE FROM user_skills WHERE user_id = $1`, [userId]);
            const cleanedSkills = [...new Set(skills.map((s) => s.trim()).filter(Boolean))];
            for (const skillName of cleanedSkills) {
                const skillRes = await client.query(
                    `INSERT INTO skills (name)
                     VALUES ($1)
                     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
                     RETURNING id`,
                    [skillName]
                );
                await client.query(
                    `INSERT INTO user_skills (user_id, skill_id)
                     VALUES ($1, $2)
                     ON CONFLICT DO NOTHING`,
                    [userId, skillRes.rows[0].id]
                );
            }
        }

        const { rows } = await client.query(
            `SELECT u.*,
                    COALESCE(ARRAY_AGG(s.name ORDER BY s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS skills
             FROM users u
             LEFT JOIN user_skills us ON us.user_id = u.id
             LEFT JOIN skills s ON s.id = us.skill_id
             WHERE u.id = $1
             GROUP BY u.id`,
            [userId]
        );
        return formatUserRow(rows[0]);
    });
};

export const getUserResumeMeta = async (userId) => {
    const { rows } = await query(
        `SELECT id, resume_url, resume_public_id, resume_original_name
         FROM users
         WHERE id = $1`,
        [userId]
    );
    return rows[0] || null;
};

/**
 * Check if a recruiter owns a job that the target student has applied to.
 */
export const recruiterCanAccessStudentResume = async (recruiterId, studentId) => {
    const { rows } = await query(
        `SELECT 1
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.applicant_id = $1 AND j.created_by = $2
         LIMIT 1`,
        [studentId, recruiterId]
    );
    return rows.length > 0;
};
