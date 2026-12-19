import { demoAccounts } from "../db/demoAccounts.js";
import { z } from "zod";

const requiredString = (requiredMsg, build = (s) => s) =>
    z.preprocess(
        (val) => (val === undefined || val === null ? "" : String(val)),
        build(z.string().trim().min(1, requiredMsg))
    );

const phoneSchema = requiredString("Phone number is required.", (s) =>
    s
        .refine((val) => /^[+]?[\d\s\-()]+$/.test(val), {
            message:
                "Phone number can only contain digits, spaces, dashes, parentheses, and an optional leading +.",
        })
        .refine(
            (val) => {
                const digits = val.replace(/\D/g, "");
                return digits.length >= 10 && digits.length <= 15;
            },
            {
                message: "Phone number must contain between 10 and 15 digits.",
            }
        )
);

const passwordSchema = z.preprocess(
    (val) => (val === undefined || val === null ? "" : String(val)),
    z
        .string()
        .min(1, "Password is required.")
        .min(8, "Password must be at least 8 characters long.")
        .max(100, "Password must not exceed 100 characters.")
        .refine(
            (val) =>
                /[A-Z]/.test(val) &&
                /[a-z]/.test(val) &&
                /[0-9]/.test(val) &&
                /[^A-Za-z0-9]/.test(val),
            {
                message:
                    "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
            }
        )
);

export const registerSchema = z.object({
    fullname: requiredString("Full name is required.", (s) =>
        s
            .min(2, "Full name must be at least 2 characters.")
            .max(120, "Full name must not exceed 120 characters.")
    ),
    email: requiredString("Email is required.", (s) =>
        s.email("Please enter a valid email address.").toLowerCase()
            .refine((email) => !demoAccounts.some((demo) => demo.email === email),
                "This address is reserved for demo sign-in.")
    ),
    phoneNumber: phoneSchema,
    password: passwordSchema,
    role: z
        .preprocess(
            (val) => (val === undefined || val === null ? "" : String(val).trim().toLowerCase()),
            z.string()
        )
        .refine((val) => ["student", "recruiter"].includes(val), {
            message: "Please select a role (student or recruiter).",
        }),
});

export const loginSchema = z.object({
    email: requiredString("Email is required.", (s) =>
        s.email("Please enter a valid email address.").toLowerCase()
    ),
    password: z.preprocess(
        (val) => (val === undefined || val === null ? "" : String(val)),
        z.string().min(1, "Password is required.")
    ),
    role: z
        .preprocess(
            (val) => (val === undefined || val === null ? "" : String(val).trim().toLowerCase()),
            z.string()
        )
        .refine((val) => ["student", "recruiter", "admin"].includes(val), {
            message: "Please select a role.",
        }),
});

export const updateProfileSchema = z.object({
    fullname: requiredString("Full name is required.", (s) =>
        s
            .min(2, "Full name must be at least 2 characters.")
            .max(120, "Full name must not exceed 120 characters.")
    ).optional(),
    email: requiredString("Email is required.", (s) =>
        s.email("Please enter a valid email address.").toLowerCase()
    ).optional(),
    phoneNumber: phoneSchema.optional(),
    bio: z.string().max(1000, "Bio must not exceed 1000 characters.").optional(),
    skills: z.union([z.string(), z.array(z.string())]).optional(),
});
