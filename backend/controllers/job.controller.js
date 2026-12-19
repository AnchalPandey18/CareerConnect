import { AppError, asyncHandler } from "../utils/AppError.js";
import { createJobSchema } from "../validators/job.validator.js";
import { findCompanyById } from "../db/queries/company.queries.js";
import {
    createJob,
    deleteJobById,
    findAllJobs,
    findJobById,
    findJobsByRecruiter,
    findRecommendedJobsForUser,
    findSavedJobsByUser,
    toggleSavedJob,
} from "../db/queries/job.queries.js";

export const postJob = asyncHandler(async (req, res) => {
    const parsed = createJobSchema.parse(req.body);

    const company = await findCompanyById(parsed.companyId);
    if (!company) {
        throw new AppError("Selected company not found.", 404);
    }
    if (company.userId !== req.id && req.user.role !== "admin") {
        throw new AppError("You can only post jobs for companies you own.", 403);
    }

    const requirements = Array.isArray(parsed.requirements)
        ? parsed.requirements
        : parsed.requirements.split(",").map((s) => s.trim()).filter(Boolean);

    const job = await createJob({
        title: parsed.title,
        description: parsed.description,
        requirements,
        salary: parsed.salary,
        experienceLevel: parsed.experience,
        location: parsed.location,
        jobType: parsed.jobType,
        position: parsed.position,
        companyId: parsed.companyId,
        createdBy: req.id,
    });

    return res.status(201).json({
        success: true,
        message: "New job created successfully.",
        job,
    });
});

export const getAllJobs = asyncHandler(async (req, res) => {
    const {
        keyword = "",
        location = "",
        jobType = "",
        minSalary,
        maxSalary,
        experience,
        page = 1,
        limit = 12,
    } = req.query;

    const result = await findAllJobs({
        keyword,
        location,
        jobType,
        minSalary,
        maxSalary,
        maxExperience: experience,
        page,
        limit,
        userId: req.id || null,
    });

    return res.status(200).json({
        success: true,
        jobs: result.jobs,
        pagination: result.pagination,
    });
});

export const getJobById = asyncHandler(async (req, res) => {
    const jobId = Number(req.params.id);
    if (Number.isNaN(jobId)) {
        throw new AppError("Invalid job ID.", 400);
    }

    const job = await findJobById(jobId, req.id || null);
    if (!job) {
        throw new AppError("Job not found.", 404);
    }

    return res.status(200).json({
        success: true,
        job,
    });
});

export const getAdminJobs = asyncHandler(async (req, res) => {
    const jobs = await findJobsByRecruiter(req.id);
    return res.status(200).json({
        success: true,
        jobs,
    });
});

export const deleteJob = asyncHandler(async (req, res) => {
    const jobId = Number(req.params.id);
    if (!Number.isInteger(jobId) || jobId <= 0) {
        throw new AppError("Invalid job ID.", 400);
    }
    const deleted = await deleteJobById(jobId, req.id);
    if (!deleted) {
        throw new AppError("Job not found or you do not have permission to delete it.", 404);
    }
    return res.status(200).json({
        success: true,
        message: "Job deleted successfully.",
    });
});

export const getRecommendedJobs = asyncHandler(async (req, res) => {
    const jobs = await findRecommendedJobsForUser(req.id, 6);
    return res.status(200).json({
        success: true,
        jobs,
    });
});

export const toggleBookmark = asyncHandler(async (req, res) => {
    const jobId = Number(req.params.id);
    if (!Number.isInteger(jobId) || jobId <= 0) {
        throw new AppError("Invalid job ID.", 400);
    }
    const job = await findJobById(jobId, req.id);
    if (!job) {
        throw new AppError("Job not found.", 404);
    }

    const result = await toggleSavedJob(req.id, jobId);
    return res.status(200).json({
        success: true,
        saved: result.saved,
        message: result.saved ? "Job saved to bookmarks." : "Job removed from bookmarks.",
    });
});

export const getSavedJobs = asyncHandler(async (req, res) => {
    const jobs = await findSavedJobsByUser(req.id);
    return res.status(200).json({
        success: true,
        jobs,
    });
});
