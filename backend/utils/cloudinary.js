import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY || process.env.API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET || process.env.API_SECRET;

export const isCloudinaryConfigured =
    Boolean(cloudName && apiKey && apiSecret) &&
    cloudName !== "your_cloudinary_cloud_name";

if (isCloudinaryConfigured) {
    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
    });
} else {
    // Graceful local fallback when Cloudinary credentials are not configured
    cloudinary.uploader = {
        upload: async (content, options = {}) => ({
            secure_url:
                options.resource_type === "raw"
                    ? "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                    : "https://api.dicebear.com/7.x/avataaars/svg?seed=jobportal",
            public_id: `mock_${Date.now()}`,
        }),
        destroy: async () => ({ result: "ok" }),
    };
}

/**
 * Upload a public image (profile photo or company logo).
 */
export const uploadPublicImage = async (dataUriContent, folder = "job-portal/images") => {
    const result = await cloudinary.uploader.upload(dataUriContent, {
        folder,
        resource_type: "image",
    });
    return {
        url: result.secure_url,
        publicId: result.public_id,
    };
};

/**
 * Upload a private PDF resume (stored as authenticated raw asset).
 */
export const uploadPrivateResume = async (dataUriContent) => {
    const result = await cloudinary.uploader.upload(dataUriContent, {
        folder: "job-portal/resumes",
        resource_type: "raw",
        type: isCloudinaryConfigured ? "authenticated" : "upload",
    });
    return {
        url: result.secure_url,
        publicId: result.public_id,
    };
};

/**
 * Generate a short-lived signed URL for an authenticated Cloudinary resume.
 */
export const getSignedResumeUrl = (publicId, fallbackUrl) => {
    if (!isCloudinaryConfigured || !publicId || publicId.startsWith("mock_")) {
        return fallbackUrl;
    }
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 5; // 5 minutes
    return cloudinary.url(publicId, {
        resource_type: "raw",
        type: "authenticated",
        sign_url: true,
        expires_at: expiresAt,
        secure: true,
    });
};

export const deleteAsset = async (publicId, resourceType = "image") => {
    if (!publicId || publicId.startsWith("mock_")) return;
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
        console.warn("Cloudinary delete warning:", err.message);
    }
};

export default cloudinary;
