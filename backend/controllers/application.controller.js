import { AppError, asyncHandler } from "../utils/AppError.js";
import {
    scheduleInterviewSchema,
    updateApplicationStatusSchema,
} from "../validators/application.validator.js";
import { findJobById } from "../db/queries/job.queries.js";
import {
    createApplicationWithHistory,
    findApplicantsByJobId,
    findApplicationByJobAndUser,
    findApplicationWithJobOwner,
    findAppliedJobsByUser,
    scheduleInterviewForApplication,
    updateApplicationStatusWithHistory,
} from "../db/queries/application.queries.js";

export const applyJob = asyncHandler(async (req, res) => {
    const userId = req.id;
    const jobId = Number(req.params.id);

    if (Number.isNaN(jobId)) {
        throw new AppError("Valid job ID is required.", 400);
    }

    const job = await findJobById(jobId, userId);
    if (!job) {
        throw new AppError("Job not found.", 404);
    }

    const existing = await findApplicationByJobAndUser(jobId, userId);
    if (existing) {
        throw new AppError("You have already applied for this job.", 409);
    }

    await createApplicationWithHistory({
        jobId,
        applicantId: userId,
        recruiterId: job.createdBy,
        jobTitle: job.title,
        applicantName: req.user.fullname,
    });

    return res.status(201).json({
        success: true,
        message: "Job applied successfully.",
    });
});

export const getAppliedJobs = asyncHandler(async (req, res) => {
    const application = await findAppliedJobsByUser(req.id);
    return res.status(200).json({
        success: true,
        application,
    });
});

export const getApplicants = asyncHandler(async (req, res) => {
    const jobId = Number(req.params.id);
    const job = await findJobById(jobId);

    if (!job) {
        throw new AppError("Job not found.", 404);
    }
    if (job.createdBy !== req.id && req.user.role !== "admin") {
        throw new AppError("You are not authorized to view applicants for this job.", 403);
    }

    const applications = await findApplicantsByJobId(jobId);
    return res.status(200).json({
        success: true,
        job: {
            ...job,
            applications,
        },
    });
});

export const updateStatus = asyncHandler(async (req, res) => {
    const applicationId = Number(req.params.id);
    const parsed = updateApplicationStatusSchema.parse(req.body);

    const existing = await findApplicationWithJobOwner(applicationId);
    if (!existing) {
        throw new AppError("Application not found.", 404);
    }
    if (existing.job_owner_id !== req.id && req.user.role !== "admin") {
        throw new AppError("You are not authorized to update this application.", 403);
    }

    await updateApplicationStatusWithHistory({
        applicationId,
        applicantId: existing.applicant_id,
        jobTitle: existing.job_title,
        status: parsed.status,
        note: parsed.note,
        changedBy: req.id,
    });

    return res.status(200).json({
        success: true,
        message: "Application status updated successfully.",
    });
});

export const scheduleInterview = asyncHandler(async (req, res) => {
    const applicationId = Number(req.params.id);
    const parsed = scheduleInterviewSchema.parse(req.body);

    const existing = await findApplicationWithJobOwner(applicationId);
    if (!existing) {
        throw new AppError("Application not found.", 404);
    }
    if (existing.job_owner_id !== req.id && req.user.role !== "admin") {
        throw new AppError("You are not authorized to schedule an interview for this application.", 403);
    }

    const interview = await scheduleInterviewForApplication({
        applicationId,
        applicantId: existing.applicant_id,
        jobTitle: existing.job_title,
        scheduledBy: req.id,
        scheduledAt: parsed.scheduledAt,
        meetingLink: parsed.meetingLink,
        location: parsed.location,
        notes: parsed.notes,
    });

    return res.status(201).json({
        success: true,
        message: "Interview scheduled successfully.",
        interview,
    });
});
