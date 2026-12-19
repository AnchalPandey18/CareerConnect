import express from "express";
import isAuthenticated, { authorizeRoles, optionalAuth } from "../middlewares/isAuthenticated.js";
import {
    deleteJob,
    getAdminJobs,
    getAllJobs,
    getJobById,
    getRecommendedJobs,
    getSavedJobs,
    postJob,
    toggleBookmark,
} from "../controllers/job.controller.js";

const router = express.Router();

// Public job browsing (with optionalAuth to compute isSaved / isApplied)
router.get("/get", optionalAuth, getAllJobs);
router.get("/recommended", isAuthenticated, authorizeRoles("student"), getRecommendedJobs);
router.get("/saved", isAuthenticated, getSavedJobs);
router.post("/bookmark/:id", isAuthenticated, toggleBookmark);
router.get("/getadminjobs", isAuthenticated, authorizeRoles("recruiter", "admin"), getAdminJobs);
router.post("/post", isAuthenticated, authorizeRoles("recruiter", "admin"), postJob);
router.delete("/:id", isAuthenticated, authorizeRoles("recruiter", "admin"), deleteJob);
router.get("/get/:id", optionalAuth, getJobById);

export default router;
