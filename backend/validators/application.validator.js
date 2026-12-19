import { z } from "zod";

export const updateApplicationStatusSchema = z.object({
    status: z
        .string()
        .trim()
        .transform((val) => val.toLowerCase())
        .pipe(z.enum(["pending", "reviewed", "shortlisted", "interview", "accepted", "rejected"])),
    note: z.string().max(500).optional().default(""),
});

export const scheduleInterviewSchema = z.object({
    scheduledAt: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
        message: "Please provide a valid date and time",
    }),
    meetingLink: z.string().trim().max(500).optional().default(""),
    location: z.string().trim().max(255).optional().default(""),
    notes: z.string().max(1000).optional().default(""),
});
