import express from "express";
import isAuthenticated, { authorizeRoles } from "../middlewares/isAuthenticated.js";
import {
    applyJob,
    getApplicants,
    getAppliedJobs,
    scheduleInterview,
    updateStatus,
} from "../controllers/application.controller.js";

const router = express.Router();

router.get("/apply/:id", isAuthenticated, authorizeRoles("student"), applyJob);
router.post("/apply/:id", isAuthenticated, authorizeRoles("student"), applyJob);
router.get("/get", isAuthenticated, authorizeRoles("student"), getAppliedJobs);
router.get("/:id/applicants", isAuthenticated, authorizeRoles("recruiter", "admin"), getApplicants);
router.post("/status/:id/update", isAuthenticated, authorizeRoles("recruiter", "admin"), updateStatus);
router.post("/:id/interview", isAuthenticated, authorizeRoles("recruiter", "admin"), scheduleInterview);

export default router;
