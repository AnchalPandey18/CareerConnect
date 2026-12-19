import swaggerJsdoc from "swagger-jsdoc";

const swaggerDefinition = {
    openapi: "3.0.0",
    info: {
        title: "PERN Stack Job Portal API",
        version: "2.0.0",
        description:
            "REST API documentation for the PERN (PostgreSQL, Express, React, Node.js) Job Portal.",
    },
    servers: [
        {
            url: "http://localhost:3000",
            description: "Local Development Server",
        },
    ],
    components: {
        securitySchemes: {
            cookieAuth: {
                type: "apiKey",
                in: "cookie",
                name: "token",
            },
        },
    },
    paths: {
        "/api/v1/user/register": {
            post: {
                tags: ["Users"],
                summary: "Register a new student or recruiter",
                responses: { 201: { description: "Account created" }, 409: { description: "Duplicate email" } },
            },
        },
        "/api/v1/user/login": {
            post: {
                tags: ["Users"],
                summary: "Authenticate and set HTTP-only JWT cookie",
                responses: { 200: { description: "Login successful" }, 401: { description: "Invalid credentials" } },
            },
        },
        "/api/v1/user/me": {
            get: {
                tags: ["Users"],
                summary: "Get currently authenticated user from cookie",
                security: [{ cookieAuth: [] }],
                responses: { 200: { description: "Current user profile" }, 401: { description: "Not authenticated" } },
            },
        },
        "/api/v1/user/profile/update": {
            post: {
                tags: ["Users"],
                summary: "Update user profile, skills, and private PDF resume",
                security: [{ cookieAuth: [] }],
                responses: { 200: { description: "Profile updated" } },
            },
        },
        "/api/v1/user/resume/{userId}": {
            get: {
                tags: ["Users"],
                summary: "Authorized private resume access (owner, applied job recruiter, or admin)",
                security: [{ cookieAuth: [] }],
                parameters: [{ name: "userId", in: "path", required: true, schema: { type: "integer" } }],
                responses: { 302: { description: "Redirects to short-lived signed URL" }, 403: { description: "Forbidden" } },
            },
        },
        "/api/v1/job/get": {
            get: {
                tags: ["Jobs"],
                summary: "Full-text search, filter, and paginate active jobs",
                parameters: [
                    { name: "keyword", in: "query", schema: { type: "string" } },
                    { name: "location", in: "query", schema: { type: "string" } },
                    { name: "jobType", in: "query", schema: { type: "string" } },
                    { name: "minSalary", in: "query", schema: { type: "number" } },
                    { name: "maxSalary", in: "query", schema: { type: "number" } },
                    { name: "experience", in: "query", schema: { type: "integer" } },
                    { name: "page", in: "query", schema: { type: "integer", default: 1 } },
                    { name: "limit", in: "query", schema: { type: "integer", default: 12 } },
                ],
                responses: { 200: { description: "Paginated job list" } },
            },
        },
        "/api/v1/job/recommended": {
            get: {
                tags: ["Jobs"],
                summary: "SQL skill-based job recommendations with match percentage",
                security: [{ cookieAuth: [] }],
                responses: { 200: { description: "Recommended jobs with matchPercentage" } },
            },
        },
        "/api/v1/job/bookmark/{id}": {
            post: {
                tags: ["Jobs"],
                summary: "Toggle bookmark/save on a job",
                security: [{ cookieAuth: [] }],
                parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
                responses: { 200: { description: "Bookmark toggled" } },
            },
        },
        "/api/v1/application/apply/{id}": {
            post: {
                tags: ["Applications"],
                summary: "Apply to a job (prevents duplicate applications)",
                security: [{ cookieAuth: [] }],
                parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
                responses: { 201: { description: "Application submitted" }, 409: { description: "Already applied" } },
            },
        },
        "/api/v1/application/status/{id}/update": {
            post: {
                tags: ["Applications"],
                summary: "Update application status and record status history",
                security: [{ cookieAuth: [] }],
                parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
                responses: { 200: { description: "Status updated" } },
            },
        },
        "/api/v1/application/{id}/interview": {
            post: {
                tags: ["Applications"],
                summary: "Schedule an interview for an application",
                security: [{ cookieAuth: [] }],
                parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
                responses: { 201: { description: "Interview scheduled" } },
            },
        },
        "/api/v1/analytics/recruiter": {
            get: {
                tags: ["Analytics & Admin"],
                summary: "Recruiter analytics KPIs, status breakdown, and trends",
                security: [{ cookieAuth: [] }],
                responses: { 200: { description: "Recruiter analytics payload" } },
            },
        },
        "/api/v1/analytics/admin": {
            get: {
                tags: ["Analytics & Admin"],
                summary: "Admin platform overview, recruiters, and companies",
                security: [{ cookieAuth: [] }],
                responses: { 200: { description: "Admin dashboard payload" } },
            },
        },
    },
};

export const swaggerSpec = swaggerJsdoc({
    definition: swaggerDefinition,
    apis: [],
});
