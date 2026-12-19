import { query, withTransaction } from "../pool.js";

export const findApplicationByJobAndUser = async (jobId, userId) => {
    const { rows } = await query(
        `SELECT * FROM applications WHERE job_id = $1 AND applicant_id = $2`,
        [jobId, userId]
    );
    return rows[0] || null;
};

export const createApplicationWithHistory = async ({ jobId, applicantId, recruiterId, jobTitle, applicantName }) => {
    return withTransaction(async (client) => {
        const { rows } = await client.query(
            `INSERT INTO applications (job_id, applicant_id, status)
             VALUES ($1, $2, 'pending')
             RETURNING *`,
            [jobId, applicantId]
        );
        const application = rows[0];

        await client.query(
            `INSERT INTO application_status_history (application_id, status, note, changed_by)
             VALUES ($1, 'pending', 'Application submitted', $2)`,
            [application.id, applicantId]
        );

        await client.query(
            `INSERT INTO notifications (user_id, type, title, message, related_id)
             VALUES ($1, 'new_application', $2, $3, $4)`,
            [
                recruiterId,
                "New Job Application",
                `${applicantName} applied for ${jobTitle}`,
                jobId,
            ]
        );

        return application;
    });
};

export const findAppliedJobsByUser = async (userId) => {
    const { rows } = await query(
        `SELECT a.id,
                a.status,
                a.created_at,
                a.updated_at,
                j.id AS job_id,
                j.title AS job_title,
                j.location AS job_location,
                j.job_type AS job_type,
                j.salary AS job_salary,
                c.id AS company_id,
                c.name AS company_name,
                c.logo_url AS company_logo,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', h.id,
                                'status', h.status,
                                'note', h.note,
                                'changedAt', h.changed_at
                            ) ORDER BY h.changed_at ASC
                        )
                        FROM application_status_history h
                        WHERE h.application_id = a.id
                    ),
                    '[]'::json
                ) AS status_history,
                (
                    SELECT json_build_object(
                        'id', i.id,
                        'scheduledAt', i.scheduled_at,
                        'meetingLink', i.meeting_link,
                        'location', i.location,
                        'notes', i.notes,
                        'status', i.status
                    )
                    FROM interviews i
                    WHERE i.application_id = a.id AND i.status != 'cancelled'
                    ORDER BY i.scheduled_at DESC
                    LIMIT 1
                ) AS interview
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         JOIN companies c ON c.id = j.company_id
         WHERE a.applicant_id = $1
         ORDER BY a.created_at DESC`,
        [userId]
    );

    return rows.map((r) => ({
        id: r.id,
        status: r.status,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        statusHistory: r.status_history,
        interview: r.interview || null,
        job: {
            id: r.job_id,
            title: r.job_title,
            location: r.job_location,
            jobType: r.job_type,
            salary: Number(r.job_salary),
            company: {
                id: r.company_id,
                name: r.company_name,
                logo: r.company_logo || "",
            },
        },
    }));
};

export const findApplicantsByJobId = async (jobId) => {
    const { rows } = await query(
        `SELECT a.id,
                a.status,
                a.created_at,
                u.id AS applicant_id,
                u.fullname,
                u.email,
                u.phone_number,
                u.bio,
                u.resume_url,
                u.resume_original_name,
                u.created_at AS user_created_at,
                COALESCE(ARRAY_AGG(DISTINCT s.name) FILTER (WHERE s.id IS NOT NULL), '{}') AS skills,
                (
                    SELECT json_build_object(
                        'id', i.id,
                        'scheduledAt', i.scheduled_at,
                        'meetingLink', i.meeting_link,
                        'location', i.location,
                        'notes', i.notes,
                        'status', i.status
                    )
                    FROM interviews i
                    WHERE i.application_id = a.id AND i.status != 'cancelled'
                    ORDER BY i.scheduled_at DESC
                    LIMIT 1
                ) AS interview
         FROM applications a
         JOIN users u ON u.id = a.applicant_id
         LEFT JOIN user_skills us ON us.user_id = u.id
         LEFT JOIN skills s ON s.id = us.skill_id
         WHERE a.job_id = $1
         GROUP BY a.id, u.id
         ORDER BY a.created_at DESC`,
        [jobId]
    );

    return rows.map((r) => ({
        id: r.id,
        status: r.status,
        createdAt: r.created_at,
        interview: r.interview || null,
        applicant: {
            id: r.applicant_id,
            fullname: r.fullname,
            email: r.email,
            phoneNumber: r.phone_number,
            createdAt: r.user_created_at,
            profile: {
                bio: r.bio || "",
                skills: Array.isArray(r.skills) ? r.skills.filter(Boolean) : [],
                resume: r.resume_url ? `/api/v1/user/resume/${r.applicant_id}` : "",
                resumeOriginalName: r.resume_original_name || "",
            },
        },
    }));
};

export const findApplicationWithJobOwner = async (applicationId) => {
    const { rows } = await query(
        `SELECT a.*, j.created_by AS job_owner_id, j.title AS job_title
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.id = $1`,
        [applicationId]
    );
    return rows[0] || null;
};

export const updateApplicationStatusWithHistory = async ({
    applicationId,
    applicantId,
    jobTitle,
    status,
    note = "",
    changedBy,
}) => {
    return withTransaction(async (client) => {
        const { rows } = await client.query(
            `UPDATE applications SET status = $1 WHERE id = $2 RETURNING *`,
            [status, applicationId]
        );

        await client.query(
            `INSERT INTO application_status_history (application_id, status, note, changed_by)
             VALUES ($1, $2, $3, $4)`,
            [applicationId, status, note, changedBy]
        );

        await client.query(
            `INSERT INTO notifications (user_id, type, title, message, related_id)
             VALUES ($1, 'status_update', $2, $3, $4)`,
            [
                applicantId,
                "Application Status Updated",
                `Your application for ${jobTitle} is now ${status}.`,
                applicationId,
            ]
        );

        return rows[0];
    });
};

export const scheduleInterviewForApplication = async ({
    applicationId,
    applicantId,
    jobTitle,
    scheduledBy,
    scheduledAt,
    meetingLink,
    location,
    notes,
}) => {
    return withTransaction(async (client) => {
        const { rows } = await client.query(
            `INSERT INTO interviews (application_id, scheduled_by, scheduled_at, meeting_link, location, notes)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [applicationId, scheduledBy, scheduledAt, meetingLink, location, notes]
        );

        await client.query(
            `UPDATE applications SET status = 'interview' WHERE id = $1`,
            [applicationId]
        );

        await client.query(
            `INSERT INTO application_status_history (application_id, status, note, changed_by)
             VALUES ($1, 'interview', $2, $3)`,
            [applicationId, `Interview scheduled for ${new Date(scheduledAt).toUTCString()}`, scheduledBy]
        );

        await client.query(
            `INSERT INTO notifications (user_id, type, title, message, related_id)
             VALUES ($1, 'interview_scheduled', $2, $3, $4)`,
            [
                applicantId,
                "Interview Scheduled",
                `An interview has been scheduled for ${jobTitle}.`,
                applicationId,
            ]
        );

        return rows[0];
    });
};
