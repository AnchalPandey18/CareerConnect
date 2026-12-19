import multer from "multer";
import { AppError } from "../utils/AppError.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const RESUME_MIME_TYPES = new Set(["application/pdf"]);

const createUpload = (allowedTypes, errorMessage) =>
    multer({
        storage: multer.memoryStorage(),
        limits: { fileSize: MAX_FILE_SIZE },
        fileFilter: (req, file, cb) => {
            if (allowedTypes.has(file.mimetype)) {
                cb(null, true);
            } else {
                cb(new AppError(errorMessage, 400, [{ field: "file", message: errorMessage }]));
            }
        },
    }).single("file");

export const uploadImage = createUpload(
    IMAGE_MIME_TYPES,
    "Only JPEG, PNG, and WebP images are allowed."
);

export const uploadResume = createUpload(
    RESUME_MIME_TYPES,
    "Only PDF files are allowed for resumes."
);

export const uploadAnySupported = createUpload(
    new Set([...IMAGE_MIME_TYPES, ...RESUME_MIME_TYPES]),
    "Only JPEG, PNG, WebP images or PDF files are allowed."
);
