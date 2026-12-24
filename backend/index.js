import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import { testConnection } from "./db/pool.js";
import { swaggerSpec } from "./utils/swagger.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { AppError } from "./utils/AppError.js";
import { getJwtSecret } from "./utils/jwt.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import analyticsRoute from "./routes/analytics.route.js";

dotenv.config();

// Fail fast if JWT_SECRET is missing or too weak
getJwtSecret();

const app = express();
app.set("trust proxy", 1);

// Security & parsing middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

const normalizeOrigin = (url) => String(url || "").trim().replace(/\/+$/, "");

const envOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

const allowedOrigins = new Set([
    ...envOrigins,
    "http://localhost:5173",
    "http://localhost:5174",
]);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
                return callback(null, true);
            }
            return callback(new AppError("Origin not allowed by CORS.", 403));
        },
        credentials: true,
    })
);

// CSRF protection for cookie-authenticated state-changing requests (SameSite=None compatibility)
app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method) || !req.cookies?.token) {
        return next();
    }

    const originHeader = req.get("origin");
    const refererHeader = req.get("referer");
    let requestOrigin = originHeader ? normalizeOrigin(originHeader) : "";

    if (!requestOrigin && refererHeader) {
        try {
            requestOrigin = new URL(refererHeader).origin;
        } catch {
            requestOrigin = "";
        }
    }

    const serverOrigin = `${req.protocol}://${req.get("host")}`;
    if (
        requestOrigin &&
        (allowedOrigins.has(requestOrigin) || requestOrigin === serverOrigin)
    ) {
        return next();
    }

    return next(new AppError("Cross-site request blocked.", 403));
});

// Health check & Swagger docs
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({ success: true, status: "ok" });
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);
app.use("/api/v1/analytics", analyticsRoute);

// 404 handler for unknown routes
app.use((req, res, next) => {
    next(new AppError("Requested route not found.", 404));
});

// Centralized error handler
app.use(errorMiddleware);

const PORT = process.env.PORT || 3000;

testConnection()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running at port ${PORT}`);
            console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
        });
    })
    .catch((err) => {
        console.error("Failed to connect to PostgreSQL:", err.message);
        console.error("Check DATABASE_URL in backend/.env and ensure PostgreSQL is running.");
        process.exit(1);
    });

export default app;
