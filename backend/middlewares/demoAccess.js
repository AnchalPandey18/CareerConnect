import { demoPhone } from "../db/demoAccounts.js";
import { AppError } from "../utils/AppError.js";

// Only account-scoped reads can continue to the existing role guards and controllers.
// Never allow every GET: the legacy application/apply route writes to PostgreSQL.
const ownReads = new Set([
    "/api/v1/user/me",
    "/api/v1/application/get",
    "/api/v1/job/saved",
    "/api/v1/job/getadminjobs",
    "/api/v1/company/get",
    "/api/v1/analytics/recruiter",
    "/api/v1/analytics/notifications",
]);

export function demoAccess(req, res, next) {
    if (req.user?.phone_number !== demoPhone) return next();

    const route = req.baseUrl.toLowerCase() + req.route.path;
    if (req.method === "GET") {
        if (ownReads.has(route)) return next();
        // No demo listings are seeded. Keep public listings and their counts out of demo sessions.
        if (route === "/api/v1/job/get") {
            return res.json({
                success: true, jobs: [],
                pagination: { total: 0, page: 1, limit: 12, totalPages: 1 },
            });
        }
        if (route === "/api/v1/job/recommended" && req.user.role === "student") {
            return res.json({ success: true, jobs: [] });
        }
    }
    return next(new AppError("This demo is read-only. Use your own account to access this feature.", 403));
}
