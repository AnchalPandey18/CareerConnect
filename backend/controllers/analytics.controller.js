import { AppError, asyncHandler } from "../utils/AppError.js";
import {
    findNotificationsByUser,
    getAdminDashboardData,
    getRecruiterAnalytics,
    markAllNotificationsRead,
    markNotificationRead,
    setCompanyVerification,
    setRecruiterVerification,
} from "../db/queries/analytics.queries.js";

export const recruiterAnalytics = asyncHandler(async (req, res) => {
    const data = await getRecruiterAnalytics(req.id);
    return res.status(200).json({ success: true, ...data });
});

export const adminDashboard = asyncHandler(async (req, res) => {
    const data = await getAdminDashboardData();
    return res.status(200).json({ success: true, ...data });
});

export const verifyRecruiter = asyncHandler(async (req, res) => {
    const recruiterId = Number(req.params.id);
    const { isVerified = true } = req.body;
    const updated = await setRecruiterVerification(recruiterId, Boolean(isVerified));
    if (!updated) {
        throw new AppError("Recruiter not found.", 404);
    }
    return res.status(200).json({
        success: true,
        message: `Recruiter ${updated.is_verified ? "verified" : "unverified"} successfully.`,
        recruiter: updated,
    });
});

export const verifyCompany = asyncHandler(async (req, res) => {
    const companyId = Number(req.params.id);
    const { isVerified = true } = req.body;
    const updated = await setCompanyVerification(companyId, Boolean(isVerified));
    if (!updated) {
        throw new AppError("Company not found.", 404);
    }
    return res.status(200).json({
        success: true,
        message: `Company ${updated.is_verified ? "verified" : "unverified"} successfully.`,
        company: updated,
    });
});

export const getNotifications = asyncHandler(async (req, res) => {
    const notifications = await findNotificationsByUser(req.id);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    return res.status(200).json({
        success: true,
        notifications,
        unreadCount,
    });
});

export const readNotification = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const ok = await markNotificationRead(id, req.id);
    if (!ok) {
        throw new AppError("Notification not found.", 404);
    }
    return res.status(200).json({ success: true });
});

export const readAllNotifications = asyncHandler(async (req, res) => {
    await markAllNotificationsRead(req.id);
    return res.status(200).json({ success: true });
});
