import { demoAccess } from "./demoAccess.js";
import { query } from "../db/pool.js";
import { AppError, asyncHandler } from "../utils/AppError.js";
import { clearAuthCookie, verifyAuthToken } from "../utils/jwt.js";

/**
 * Require a valid HTTP-only JWT cookie and attach the fresh user record to req.user.
 */
export const isAuthenticated = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) {
        throw new AppError("User not authenticated. Please log in.", 401);
    }

    let decoded;
    try {
        decoded = verifyAuthToken(token);
    } catch (err) {
        clearAuthCookie(res);
        if (err?.name === "TokenExpiredError") {
            throw new AppError("Your session has expired. Please log in again.", 401);
        }
        throw new AppError("Invalid session. Please log in again.", 401);
    }

    const { rows } = await query(
        `SELECT id, fullname, email, phone_number, role, is_verified
         FROM users
         WHERE id = $1`,
        [decoded.userId]
    );

    if (rows.length === 0) {
        clearAuthCookie(res);
        throw new AppError("User account no longer exists.", 401);
    }

    req.id = rows[0].id;
    req.user = rows[0];
    return demoAccess(req, res, next);
});

/**
 * Attach req.user / req.id if a valid cookie is present, but allow anonymous access.
 */
export const optionalAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) return next();

        const decoded = verifyAuthToken(token);
        const { rows } = await query(
            `SELECT id, fullname, email, phone_number, role, is_verified
             FROM users
             WHERE id = $1`,
            [decoded.userId]
        );
        if (rows.length > 0) {
            req.id = rows[0].id;
            req.user = rows[0];
        }
    } catch {
        // Ignore invalid/expired token on public routes
    }
    return demoAccess(req, res, next);
};

/**
 * Role-based authorization guard.
 */
export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return next(
            new AppError("You do not have permission to perform this action.", 403)
        );
    }
    next();
};

export default isAuthenticated;
