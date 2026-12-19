import jwt from "jsonwebtoken";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Read and validate JWT_SECRET from environment variables.
 * Never falls back to a hardcoded secret.
 */
export const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.trim().length < 32) {
        throw new Error(
            "JWT_SECRET must be set in .env and be at least 32 characters long."
        );
    }
    return secret;
};

export const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || "1d";

/**
 * Sign a JWT token for an authenticated user.
 */
export const signAuthToken = (payload) =>
    jwt.sign(payload, getJwtSecret(), { expiresIn: getJwtExpiresIn() });

/**
 * Verify a JWT token and return its decoded payload.
 */
export const verifyAuthToken = (token) => jwt.verify(token, getJwtSecret());

/**
 * Cookie options for HTTP-only JWT authentication.
 */
export const getCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";
    const maxAgeMs = Number(process.env.COOKIE_MAX_AGE_MS) || ONE_DAY_MS;

    return {
        maxAge: maxAgeMs,
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
        path: "/",
    };
};

/**
 * Clear the authentication cookie using matching attributes.
 */
export const clearAuthCookie = (res) => {
    const isProduction = process.env.NODE_ENV === "production";
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
        path: "/",
    });
};
