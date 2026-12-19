import { query } from "../pool.js";

/**
 * Recruiter analytics: summary KPIs, status breakdown, top jobs, and daily applications (last 14 days).
 */
export const getRecruiterAnalytics = async (recruiterId) => {
    const summaryRes = await query(
        `SELECT
            (SELECT COUNT(*) FROM companies WHERE user_id = $1) AS total_companies,
            (SELECT COUNT(*) FROM jobs WHERE created_by = $1) AS total_jobs,
            (SELECT COUNT(*) FROM applications a JOIN jobs j ON j.id = a.job_id WHERE j.created_by = $1) AS total_applications,
            (SELECT COUNT(*) FROM interviews i JOIN applications a ON a.id = i.application_id JOIN jobs j ON j.id = a.job_id WHERE j.created_by = $1 AND i.status = 'scheduled') AS upcoming_interviews`,
        [recruiterId]
    );

    const statusRes = await query(
        `SELECT a.status, COUNT(*)::INT AS count
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE j.created_by = $1
         GROUP BY a.status
         ORDER BY count DESC`,
        [recruiterId]
    );

    const topJobsRes = await query(
        `SELECT j.id, j.title, c.name AS company_name, COUNT(a.id)::INT AS applicant_count
         FROM jobs j
         JOIN companies c ON c.id = j.company_id
         LEFT JOIN applications a ON a.job_id = j.id
         WHERE j.created_by = $1
         GROUP BY j.id, c.name
         ORDER BY applicant_count DESC, j.created_at DESC
         LIMIT 5`,
        [recruiterId]
    );

    const trendRes = await query(
        `SELECT TO_CHAR(DATE_TRUNC('day', a.created_at), 'YYYY-MM-DD') AS date,
                COUNT(*)::INT AS count
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE j.created_by = $1
           AND a.created_at >= NOW() - INTERVAL '14 days'
         GROUP BY DATE_TRUNC('day', a.created_at)
         ORDER BY DATE_TRUNC('day', a.created_at) ASC`,
        [recruiterId]
    );

    const s = summaryRes.rows[0];
    return {
        summary: {
            totalCompanies: Number(s.total_companies),
            totalJobs: Number(s.total_jobs),
            totalApplications: Number(s.total_applications),
            upcomingInterviews: Number(s.upcoming_interviews),
        },
        statusBreakdown: statusRes.rows,
        topJobs: topJobsRes.rows,
        applicationTrend: trendRes.rows,
    };
};

/**
 * Admin dashboard: platform stats + recruiters list + companies list.
 */
export const getAdminDashboardData = async () => {
    const statsRes = await query(
        `SELECT
            (SELECT COUNT(*) FROM users WHERE role = 'student') AS total_students,
            (SELECT COUNT(*) FROM users WHERE role = 'recruiter') AS total_recruiters,
            (SELECT COUNT(*) FROM users WHERE role = 'recruiter' AND is_verified = FALSE) AS pending_recruiters,
            (SELECT COUNT(*) FROM companies) AS total_companies,
            (SELECT COUNT(*) FROM jobs) AS total_jobs,
            (SELECT COUNT(*) FROM applications) AS total_applications`
    );

    const recruitersRes = await query(
        `SELECT u.id, u.fullname, u.email, u.phone_number, u.is_verified, u.created_at,
                COUNT(DISTINCT c.id)::INT AS company_count,
                COUNT(DISTINCT j.id)::INT AS job_count
         FROM users u
         LEFT JOIN companies c ON c.user_id = u.id
         LEFT JOIN jobs j ON j.created_by = u.id
         WHERE u.role = 'recruiter'
         GROUP BY u.id
         ORDER BY u.is_verified ASC, u.created_at DESC`
    );

    const companiesRes = await query(
        `SELECT c.id, c.name, c.location, c.website, c.is_verified, c.created_at,
                u.fullname AS owner_name, u.email AS owner_email
         FROM companies c
         JOIN users u ON u.id = c.user_id
         ORDER BY c.is_verified ASC, c.created_at DESC`
    );

    const s = statsRes.rows[0];
    return {
        stats: {
            totalStudents: Number(s.total_students),
            totalRecruiters: Number(s.total_recruiters),
            pendingRecruiters: Number(s.pending_recruiters),
            totalCompanies: Number(s.total_companies),
            totalJobs: Number(s.total_jobs),
            totalApplications: Number(s.total_applications),
        },
        recruiters: recruitersRes.rows.map((r) => ({
            id: r.id,
            fullname: r.fullname,
            email: r.email,
            phoneNumber: r.phone_number,
            isVerified: r.is_verified,
            createdAt: r.created_at,
            companyCount: r.company_count,
            jobCount: r.job_count,
        })),
        companies: companiesRes.rows.map((c) => ({
            id: c.id,
            name: c.name,
            location: c.location,
            website: c.website,
            isVerified: c.is_verified,
            createdAt: c.created_at,
            ownerName: c.owner_name,
            ownerEmail: c.owner_email,
        })),
    };
};

export const setRecruiterVerification = async (recruiterId, isVerified) => {
    const { rows } = await query(
        `UPDATE users
         SET is_verified = $1
         WHERE id = $2 AND role = 'recruiter'
         RETURNING id, fullname, email, is_verified`,
        [isVerified, recruiterId]
    );
    return rows[0] || null;
};

export const setCompanyVerification = async (companyId, isVerified) => {
    const { rows } = await query(
        `UPDATE companies
         SET is_verified = $1
         WHERE id = $2
         RETURNING id, name, is_verified`,
        [isVerified, companyId]
    );
    return rows[0] || null;
};

export const findNotificationsByUser = async (userId, limit = 20) => {
    const { rows } = await query(
        `SELECT id, type, title, message, is_read, related_id, created_at
         FROM notifications
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2`,
        [userId, limit]
    );
    return rows.map((r) => ({
        id: r.id,
        type: r.type,
        title: r.title,
        message: r.message,
        isRead: r.is_read,
        relatedId: r.related_id,
        createdAt: r.created_at,
    }));
};

export const markNotificationRead = async (notificationId, userId) => {
    const { rowCount } = await query(
        `UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2`,
        [notificationId, userId]
    );
    return rowCount > 0;
};

export const markAllNotificationsRead = async (userId) => {
    await query(`UPDATE notifications SET is_read = TRUE WHERE user_id = $1`, [userId]);
};
