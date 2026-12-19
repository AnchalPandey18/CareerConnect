import { z } from "zod";

const requiredString = (requiredMsg, build = (s) => s) =>
    z.preprocess(
        (val) => (val === undefined || val === null ? "" : String(val)),
        build(z.string().trim().min(1, requiredMsg))
    );

const requiredNumber = (requiredMsg, invalidMsg, build = (s) => s) =>
    z.preprocess(
        (val) => (val === undefined || val === null || String(val).trim() === "" ? undefined : Number(val)),
        build(z.number({ error: (issue) => (issue.input === undefined ? requiredMsg : invalidMsg) }))
    );

export const createJobSchema = z.object({
    title: requiredString("Job title is required.", (s) =>
        s
            .min(3, "Job title must be at least 3 characters.")
            .max(200, "Job title must not exceed 200 characters.")
    ),
    description: requiredString("Job description is required.", (s) =>
        s.min(10, "Description must be at least 10 characters.")
    ),
    requirements: z.union([z.string(), z.array(z.string())]).optional().default(""),
    salary: requiredNumber("Salary is required.", "Salary must be a valid number.", (s) =>
        s.min(0, "Salary must be a non-negative number.")
    ),
    location: requiredString("Location is required.", (s) =>
        s
            .min(2, "Location must be at least 2 characters.")
            .max(150, "Location must not exceed 150 characters.")
    ),
    jobType: requiredString("Job type is required.", (s) =>
        s
            .min(2, "Job type must be at least 2 characters.")
            .max(50, "Job type must not exceed 50 characters.")
    ),
    experience: requiredNumber("Experience level is required.", "Experience must be a valid number.", (s) =>
        s.int("Experience must be a whole number.").min(0, "Experience must be 0 or greater.")
    ),
    position: requiredNumber("Number of positions is required.", "Positions must be a valid number.", (s) =>
        s.int("Positions must be a whole number.").min(1, "Number of positions must be at least 1.")
    ),
    companyId: requiredNumber("Please select a company.", "Please select a valid company.", (s) =>
        s.int("Please select a valid company.").positive("Please select a valid company.")
    ),
});
