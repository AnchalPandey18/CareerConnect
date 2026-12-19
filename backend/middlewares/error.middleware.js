import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";

const PG_CONNECTION_ERROR_CODES = new Set([
    "ECONNREFUSED",
    "ETIMEDOUT",
    "ENOTFOUND",
    "57P01",
    "57P02",
    "57P03",
    "08000",
    "08003",
    "08006",
]);

/**
 * Centralized Express error-handling middleware.
 * Returns consistent JSON responses without exposing sensitive server or database details.
 */
export const errorMiddleware = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    // Zod v4 uses `issues` (Zod v3 used `errors`)
    if (err instanceof ZodError) {
        const issues = err.issues || err.errors || [];
        const formatted = issues.map((issue) => ({
            field: Array.isArray(issue.path) ? issue.path.join(".") : "",
            message: issue.message,
        }));
        return res.status(400).json({
            success: false,
            message: formatted[0]?.message || "Please check the highlighted fields.",
            errors: formatted,
        });
    }

    // Malformed JSON request body
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid request format.",
        });
    }

    // Multer file upload errors
    if (err instanceof multer.MulterError) {
        const isSizeError = err.code === "LIMIT_FILE_SIZE";
        const message = isSizeError
            ? "File size exceeds the 5 MB limit."
            : err.code === "LIMIT_UNEXPECTED_FILE"
            ? "Unexpected file upload field."
            : "File upload failed. Please try again.";
        return res.status(isSizeError ? 413 : 400).json({
            success: false,
            message,
            errors: [{ field: "file", message }],
        });
    }

    // PostgreSQL unique constraint violation (23505)
    if (err?.code === "23505") {
        const detail = String(err.detail || "").toLowerCase();
        const constraint = String(err.constraint || "").toLowerCase();
        if (detail.includes("email") || constraint.includes("email")) {
            const msg = "An account with this email already exists.";
            return res.status(409).json({
                success: false,
                message: msg,
                errors: [{ field: "email", message: msg }],
            });
        }
        return res.status(409).json({
            success: false,
            message: "This record already exists.",
        });
    }

    if (err?.code === "23503") {
        return res.status(400).json({
            success: false,
            message: "Referenced resource does not exist.",
        });
    }

    if (err?.code === "22P02") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID format.",
        });
    }

    if (PG_CONNECTION_ERROR_CODES.has(err?.code)) {
        console.error("Database connection error:", err.code, err.message);
        return res.status(503).json({
            success: false,
            message: "Service is temporarily unavailable. Please try again later.",
        });
    }

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.errors ? { errors: err.errors } : {}),
        });
    }

    console.error("Unhandled error:", err);
    return res.status(500).json({
        success: false,
        message: "Something went wrong on the server. Please try again later.",
    });
};
