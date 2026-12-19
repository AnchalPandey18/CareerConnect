import { z } from "zod";

const requiredString = (requiredMsg, build = (s) => s) =>
    z.preprocess(
        (val) => (val === undefined || val === null ? "" : String(val)),
        build(z.string().trim().min(1, requiredMsg))
    );

export const registerCompanySchema = z.object({
    companyName: requiredString("Company name is required.", (s) =>
        s
            .min(2, "Company name must be at least 2 characters.")
            .max(150, "Company name must not exceed 150 characters.")
    ),
});

export const updateCompanySchema = z.object({
    name: requiredString("Company name is required.", (s) =>
        s
            .min(2, "Company name must be at least 2 characters.")
            .max(150, "Company name must not exceed 150 characters.")
    ),
    description: z.string().max(2000, "Description must not exceed 2000 characters.").optional().default(""),
    website: z
        .string()
        .trim()
        .max(255, "Website URL must not exceed 255 characters.")
        .refine(
            (val) => !val || /^https?:\/\/.+\..+/i.test(val),
            "Please enter a valid website URL (starting with http:// or https://)."
        )
        .optional()
        .default(""),
    location: z.string().trim().max(150, "Location must not exceed 150 characters.").optional().default(""),
});
