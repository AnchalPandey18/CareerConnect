import bcrypt from "bcryptjs";
import getDataUri from "../utils/datauri.js";
import {
    clearAuthCookie,
    getCookieOptions,
    signAuthToken,
} from "../utils/jwt.js";
import {
    uploadPublicImage,
    uploadPrivateResume,
    getSignedResumeUrl,
} from "../utils/cloudinary.js";
import { AppError, asyncHandler } from "../utils/AppError.js";
import {
    registerSchema,
    loginSchema,
    updateProfileSchema,
} from "../validators/auth.validator.js";
import {
    createUser,
    findUserByEmail,
    findUserProfileById,
    getUserResumeMeta,
    recruiterCanAccessStudentResume,
    updateUserProfile,
} from "../db/queries/user.queries.js";

// Auth cookie options are centralized in utils/jwt.js

export const register = asyncHandler(async (req, res) => {
    const parsed = registerSchema.parse(req.body);

    const existing = await findUserByEmail(parsed.email);
    if (existing) {
        const msg = "An account with this email already exists.";
        throw new AppError(msg, 409, [{ field: "email", message: msg }]);
    }

    let profilePhotoUrl = "";
    let profilePhotoPublicId = "";
    if (req.file) {
        if (!req.file.mimetype.startsWith("image/")) {
            const msg = "Profile photo must be a JPEG, PNG, or WebP image.";
            throw new AppError(msg, 400, [{ field: "file", message: msg }]);
        }
        try {
            const fileUri = getDataUri(req.file);
            const uploaded = await uploadPublicImage(fileUri.content, "job-portal/avatars");
            profilePhotoUrl = uploaded.url;
            profilePhotoPublicId = uploaded.publicId;
        } catch (uploadErr) {
            console.error("Profile photo upload failed:", uploadErr.message);
            throw new AppError("Failed to upload profile photo. Please try again.", 502);
        }
    }

    const passwordHash = await bcrypt.hash(parsed.password, 10);

    await createUser({
        fullname: parsed.fullname,
        email: parsed.email,
        phoneNumber: parsed.phoneNumber,
        passwordHash,
        role: parsed.role,
        isVerified: parsed.role === "student",
        profilePhotoUrl,
        profilePhotoPublicId,
    });

    return res.status(201).json({
        success: true,
        message: "Account created successfully.",
    });
});

export const login = asyncHandler(async (req, res) => {
    const parsed = loginSchema.parse(req.body);

    const record = await findUserByEmail(parsed.email);
    if (!record) {
        throw new AppError("Incorrect email or password.", 401);
    }

    const isPasswordMatch = await bcrypt.compare(parsed.password, record.passwordHash);
    if (!isPasswordMatch) {
        throw new AppError("Incorrect email or password.", 401);
    }

    if (parsed.role !== record.user.role) {
        const msg = "Account doesn't exist with the selected role.";
        throw new AppError(msg, 403, [{ field: "role", message: msg }]);
    }

    const token = signAuthToken({
        userId: record.user.id,
        role: record.user.role,
    });

    return res
        .status(200)
        .cookie("token", token, getCookieOptions())
        .json({
            success: true,
            message: `Welcome back ${record.user.fullname}`,
            user: record.user,
        });
});

export const logout = asyncHandler(async (req, res) => {
    clearAuthCookie(res);
    return res
        .status(200)
        .json({
            success: true,
            message: "Logged out successfully.",
        });
});

export const getMe = asyncHandler(async (req, res) => {
    const user = await findUserProfileById(req.id);
    if (!user) {
        throw new AppError("User not found.", 404);
    }
    return res.status(200).json({
        success: true,
        user,
    });
});

export const updateProfile = asyncHandler(async (req, res) => {
    const parsed = updateProfileSchema.parse(req.body);

    let skillsArray;
    if (parsed.skills !== undefined) {
        skillsArray = Array.isArray(parsed.skills)
            ? parsed.skills
            : parsed.skills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    let resumeUrl;
    let resumePublicId;
    let resumeOriginalName;

    if (req.file) {
        if (req.file.mimetype !== "application/pdf") {
            const msg = "Resume must be a PDF file.";
            throw new AppError(msg, 400, [{ field: "file", message: msg }]);
        }
        try {
            const fileUri = getDataUri(req.file);
            const uploaded = await uploadPrivateResume(fileUri.content);
            resumeUrl = uploaded.url;
            resumePublicId = uploaded.publicId;
            resumeOriginalName = req.file.originalname;
        } catch (uploadErr) {
            console.error("Resume upload failed:", uploadErr.message);
            throw new AppError("Failed to upload resume. Please try again.", 502);
        }
    }

    const updatedUser = await updateUserProfile(req.id, {
        fullname: parsed.fullname,
        email: parsed.email,
        phoneNumber: parsed.phoneNumber,
        bio: parsed.bio,
        skills: skillsArray,
        resumeUrl,
        resumePublicId,
        resumeOriginalName,
    });

    return res.status(200).json({
        success: true,
        message: "Profile updated successfully.",
        user: updatedUser,
    });
});

/**
 * Authorized private resume access:
 * Allowed for the resume owner, an admin, or a recruiter who owns a job the student applied to.
 */
export const getResume = asyncHandler(async (req, res) => {
    const targetUserId = Number(req.params.userId);
    if (Number.isNaN(targetUserId)) {
        throw new AppError("Invalid user ID.", 400);
    }

    const isOwner = req.id === targetUserId;
    const isAdmin = req.user.role === "admin";
    let isAuthorizedRecruiter = false;

    if (!isOwner && !isAdmin && req.user.role === "recruiter") {
        isAuthorizedRecruiter = await recruiterCanAccessStudentResume(req.id, targetUserId);
    }

    if (!isOwner && !isAdmin && !isAuthorizedRecruiter) {
        throw new AppError("You are not authorized to access this resume.", 403);
    }

    const meta = await getUserResumeMeta(targetUserId);
    if (!meta || !meta.resume_url) {
        throw new AppError("Resume not found.", 404);
    }

    const signedUrl = getSignedResumeUrl(meta.resume_public_id, meta.resume_url);
    return res.redirect(signedUrl);
});
