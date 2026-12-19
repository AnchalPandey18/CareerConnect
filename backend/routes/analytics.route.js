import express from "express";
import isAuthenticated, { authorizeRoles } from "../middlewares/isAuthenticated.js";
import {
    adminDashboard,
    getNotifications,
    readAllNotifications,
    readNotification,
    recruiterAnalytics,
    verifyCompany,
    verifyRecruiter,
} from "../controllers/analytics.controller.js";

const router = express.Router();

router.get("/recruiter", isAuthenticated, authorizeRoles("recruiter", "admin"), recruiterAnalytics);
router.get("/admin", isAuthenticated, authorizeRoles("admin"), adminDashboard);
router.patch("/admin/recruiters/:id/verify", isAuthenticated, authorizeRoles("admin"), verifyRecruiter);
router.patch("/admin/companies/:id/verify", isAuthenticated, authorizeRoles("admin"), verifyCompany);

router.get("/notifications", isAuthenticated, getNotifications);
router.patch("/notifications/read-all", isAuthenticated, readAllNotifications);
router.patch("/notifications/:id/read", isAuthenticated, readNotification);

export default router;
