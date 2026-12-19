# CareerConnect

![React 18](https://img.shields.io/badge/React-18-087EA4?logo=react&logoColor=white)
![Node.js 20](https://img.shields.io/badge/Node.js-20-417E38?logo=nodedotjs&logoColor=white)
![Express 4](https://img.shields.io/badge/Express-4-263238?logo=express)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-086DD7?logo=docker&logoColor=white)

## Project Overview

CareerConnect is a full-stack recruitment platform for students, recruiters, and administrators. Students can discover openings and follow an application from submission to interview. Recruiters can publish roles, review applicants, and track hiring activity. Administrators can review platform activity and verify recruiters and companies.

The React client talks to an Express API backed by PostgreSQL. The application uses SQL for full-text search, skill matching, and hiring analytics. A single Docker Compose project runs the web client, API, and database.

**Getting started:** [Run with Docker](#docker-setup) ? [Try a demo account](#demo-login) ? [Explore the API](#api-endpoints)

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Demo Login](#demo-login)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Authentication and Security](#authentication-and-security)
- [Database](#database)
- [Installation and Setup](#installation-and-setup)
- [Docker Setup](#docker-setup)
- [API Endpoints](#api-endpoints)
- [Future Enhancements](#future-enhancements)

## Key Features

### Student

- Search job listings by keyword and narrow results with filters and pagination.
- Compare recommended roles using the percentage of required skills matched by the student's profile.
- Update profile details and skills, upload a PDF resume, and bookmark jobs.
- Apply for jobs, review status history, and see scheduled interviews and meeting links.

### Recruiter

- Register companies, edit company details and logos, and post jobs with skill requirements.
- Review applicants for owned jobs, access authorized resumes, and update application statuses.
- Schedule interviews with a date, location, meeting link, and notes.
- Track companies, job postings, applications, upcoming interviews, status breakdowns, and top jobs.

### Admin

- Review platform totals for students, recruiters, companies, jobs, and applications.
- See recruiters awaiting verification and grant or revoke recruiter and company verification.

Signed-in users can also review in-app notifications and mark them as read.

## Demo Login

After [starting the services](#docker-setup), run the dedicated seed from the repository root.

```sh
docker compose exec -T backend node db/seedDemo.js
```

Open [CareerConnect sign-in](http://localhost:5173/login) and select **Demo Student** or **Demo Recruiter**. The button selects the role and calls the same login API used for manual sign-in. To sign in manually, select the matching role and use the public demo credentials below.

| Button | Email | Password | Landing page |
| --- | --- | --- | --- |
| Demo Student | `demo.student@example.com` | `StudentDemo@26` | Student home (`/`) |
| Demo Recruiter | `demo.recruiter@example.com` | `RecruiterDemo@26` | Companies (`/admin/companies`) |

**Demo sessions are read-only.** The API limits access to account-specific views and returns empty job lists and recommendations. The seed creates only these two accounts. It adds no companies, jobs, or applications. To test a complete hiring workflow locally, register separate student and recruiter accounts and use sample data.

The [demo seed](backend/db/seedDemo.js) runs in a transaction. It skips matching accounts and aborts on conflicting records. If demo login fails, check the seed output and backend logs. The general `db:seed` and `db:setup` scripts load a different dataset.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 5, React Router 6, Context API, custom hooks, Axios |
| Interface | Tailwind CSS 3, Radix UI, Lucide React, Framer Motion, Embla Carousel, Sonner, next-themes |
| Backend | Node.js 20, Express 4, Zod, Multer, Cloudinary, Swagger JSDoc, Swagger UI |
| Authentication | bcryptjs, jsonwebtoken, cookie-parser, HTTP-only cookies |
| Data | PostgreSQL 16, node-postgres (`pg`), parameterized SQL, connection pooling |
| Containers | Docker Compose, Alpine-based Node.js and PostgreSQL images, Nginx |

Versions reflect the package manifests and Docker images used by the project.

## System Architecture

```mermaid
flowchart LR
    UI["Browser ? React SPA"]
    subgraph Stack["Docker Compose"]
        Web["Nginx ? frontend"]
        API["Express ? backend"]
        DB[("PostgreSQL ? postgres")]
        Web -->|"/api/* proxy"| API
        API <-->|"SQL via pg"| DB
    end
    UI <-->|"Static assets, JSON and cookies"| Web
    API <-->|"Media uploads and references"| Media["Cloudinary"]
    UI -->|"Authorized resume redirect"| Media
```

In Docker, Nginx serves the Vite build and proxies API requests to Express on the internal network. PostgreSQL persists data in the `postgres_data` volume and has no published host port. During local development, Vite serves the client and Axios calls Express directly.

## Project Structure

```text
.
??? backend/
?   ??? index.js            Express entry point and route mounts
?   ??? controllers/        Request handlers for the five API groups
?   ??? db/
?   ?   ??? queries/        SQL grouped by domain
?   ?   ??? pool.js         Connection pool and transaction helper
?   ?   ??? schema.sql      Tables, constraints, indexes and triggers
?   ?   ??? migrate.js      Schema and general seed runner
?   ?   ??? seed.sql        General sample dataset
?   ?   ??? demoAccounts.js Public demo identities
?   ?   ??? seedDemo.js     Dedicated demo account seed
?   ??? middlewares/        Authentication, demo restrictions, uploads and errors
?   ??? routes/             Express routers
?   ??? validators/         Zod request schemas
?   ??? utils/              Tokens, media storage, errors and OpenAPI
?   ??? Dockerfile
??? frontend/
?   ??? public/             Static assets
?   ??? src/
?   ?   ??? App.jsx         Client routes and role-specific pages
?   ?   ??? components/     Student views, admin/, auth/, shared/ and ui/
?   ?   ??? context/        Authentication state
?   ?   ??? hooks/          Data fetching and notifications
?   ?   ??? lib/            Axios client, validation and error helpers
?   ?   ??? utils/          API constants
?   ??? nginx.conf          SPA fallback and API reverse proxy
?   ??? Dockerfile
??? docs/                   Architecture and relationship diagrams
??? .env.example            Compose configuration template
??? docker-compose.yml      Services, networking, health checks and volume
```

## Authentication and Security

1. **Registration.** Public registration accepts student and recruiter roles. The backend hashes passwords with bcryptjs using a cost of 10. Demo addresses are reserved.
2. **Sign-in.** Express checks the password and selected role, signs a JSON Web Token (JWT), and sets an HTTP-only cookie with `SameSite=Lax`. Production mode enables the `Secure` flag.
3. **Session restoration.** Axios sends credentials with requests. On page load, React's authentication context calls `GET /api/v1/user/me`. Protected requests verify the token and load the current user from PostgreSQL. Logout clears the cookie.
4. **Authorization.** Client routes control navigation. Express checks roles, and handlers enforce resource ownership for operations such as applicant review and interview scheduling. Demo sessions have additional server-side restrictions.

The API uses Helmet, a CORS origin allowlist, Zod validation, parameterized SQL, and centralized error handling. Multer limits individual uploads to 5 MiB and checks MIME types for JPEG, PNG, WebP, and PDF files.

With Cloudinary configured, resumes are authenticated assets. The resume endpoint checks whether the requester is the owner, an admin, or a recruiter whose job the student applied to before redirecting to a signed URL.

## Database

The [PostgreSQL schema](backend/db/schema.sql) defines 11 tables. See also the [architecture and ER diagrams](docs/ARCHITECTURE_AND_ER.md).

| Tables | Relationships and constraints |
| --- | --- |
| `users`, `companies`, `jobs` | A user can own multiple companies. Each job references its company and the user who posted it. |
| `skills`, `user_skills`, `job_skills` | Two join tables connect users and jobs to a shared skill vocabulary. Composite keys prevent duplicate associations. |
| `applications`, `application_status_history` | Each application links a student to a job. A unique job?applicant pair prevents duplicate submissions. History records status changes, notes, actors, and timestamps. |
| `interviews` | Each interview references an application and the user who scheduled it. |
| `saved_jobs` | A composite user?job key allows one bookmark per user per job. |
| `notifications` | Each notification belongs to a user and records its read state. |

**Search.** PostgreSQL generates a `tsvector` from the job title, description, location, and type. A GIN index supports full-text search. The listing query also checks partial matches against titles, descriptions, and company names.

**Recommendations.** SQL divides the number of distinct matching skills by the number of required skills and rounds the result to a percentage. Jobs are ranked by match percentage and then by posting date.

## Installation and Setup

### Prerequisites

- **Both paths:** Git and a clone of the repository.
- **Docker:** Docker Engine with the Compose plugin or Docker Desktop. Use a Compose version that supports `up --wait`. The images install the application dependencies.
- **Local development:** Node.js 20 with npm, a running PostgreSQL server, and the PostgreSQL command-line tools. The Docker stack uses PostgreSQL 16.

### Clone the repository

```sh
git clone https://github.com/AnchalPandey18/mern-job-portal.git CareerConnect
cd CareerConnect
```

Run subsequent commands from the repository root unless a block changes directories. Choose either Docker or local development to avoid port conflicts.

### Environment configuration

Copy the relevant templates **only on first setup**. Keep existing local files and never commit populated environment files. In PowerShell, use `Copy-Item` in place of `cp`.

| Mode | Configuration file | Settings |
| --- | --- | --- |
| Docker | [Root template](.env.example) ? `.env` | Choose the PostgreSQL user, password, and database. Compose constructs the backend connection URL. Check the published ports and frontend origin. |
| Local API | [Backend template](backend/.env.example) ? `backend/.env` | Set `DATABASE_URL` for your local database, `PORT` for Express, and `FRONTEND_URL` to the browser origin. |
| Local client | [Frontend template](frontend/.env.example) ? `frontend/.env` | Set `VITE_API_URL` to the API base, normally `http://localhost:3000/api/v1`. Vite client settings are public. |

For either backend setup, set `JWT_SECRET` to a unique random value of at least 32 characters. Use a password manager or generate a value locally with Node.js.

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Keep the output private. Use development mode for local HTTP. Production cookies require HTTPS. For real image and resume uploads, configure the three Cloudinary settings in the root or backend environment file. Without credentials, the development fallback returns sample URLs and does not persist uploaded files.

### Local development without Docker

Create an empty database using a PostgreSQL role with database creation privileges. Skip `createdb` if the database already exists.

```sh
createdb -U postgres job_portal
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit the copied files before continuing. The database name and user in `DATABASE_URL` must match your PostgreSQL setup.

**Terminal 1 ? backend**

```sh
cd backend
npm ci
npm run db:migrate
node db/seedDemo.js
npm run dev
```

The migration applies `db/schema.sql`. Omit the seed command if you do not need demo access.

**Terminal 2 ? frontend**

```sh
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). For a frontend quality check, run `npm run lint` and `npm run build` from `frontend/`.

## Docker Setup

From the repository root, create the Compose environment file if it does not already exist.

```sh
cp .env.example .env
```

Complete the [environment configuration](#environment-configuration), start Docker, then run the following commands.

```sh
docker compose config --quiet
docker compose up -d --build --wait
docker compose exec -T backend node db/seedDemo.js
docker compose ps
```

The PostgreSQL image runs `backend/db/schema.sql` when the database volume is first initialized. Rebuilding an image leaves the existing volume in place. The dedicated demo seed is optional and safe to repeat.

| Local service | Default address |
| --- | --- |
| CareerConnect | [http://localhost:5173](http://localhost:5173) |
| API health check | [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health) |
| Swagger UI | [http://localhost:3000/api-docs/](http://localhost:3000/api-docs/) |

### Container management

| Task | Command |
| --- | --- |
| Build application images | `docker compose build backend frontend` |
| Start services and wait for health checks | `docker compose up -d --wait` |
| Check container status | `docker compose ps` |
| Follow API and database logs | `docker compose logs -f backend postgres` |
| Stop services and keep containers | `docker compose stop` |
| Restart stopped containers | `docker compose start` |
| Rebuild and start after source changes | `docker compose up -d --build --wait backend frontend` |
| Remove containers and network while keeping the named database volume | `docker compose down` |

## API Endpoints

Paths below are relative to `/api/v1`. The access column lists route-level permissions. Ownership checks and [demo restrictions](#demo-login) also apply. Authenticated requests use the cookie set by the login endpoint.

### Accounts and service health

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Check API availability |
| POST | `/user/register` | Public | Create a student or recruiter account |
| POST | `/user/login` | Public | Validate email, password, and role and set the cookie |
| GET | `/user/logout` | Public | Clear the session cookie |
| GET | `/user/me` | Signed in | Fetch the current profile |
| POST | `/user/profile/update` | Signed in | Update profile details, skills, or resume |
| GET | `/user/resume/:userId` | Authorized viewer | Redirect to the user's resume |

### Companies and jobs

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/company/register` | Recruiter, admin | Register a company |
| GET | `/company/get` | Recruiter, admin | List companies owned by the caller |
| GET | `/company/get/:id` | Recruiter, admin | Retrieve a company |
| PUT | `/company/update/:id` | Recruiter, admin | Update company details or logo |
| GET | `/job/get` | Public | Search, filter, and paginate listings |
| GET | `/job/get/:id` | Public | Retrieve a job |
| GET | `/job/recommended` | Student | Fetch skill-based recommendations |
| GET | `/job/saved` | Signed in | List bookmarks |
| POST | `/job/bookmark/:id` | Signed in | Toggle a bookmark |
| GET | `/job/getadminjobs` | Recruiter, admin | List jobs posted by the caller |
| POST | `/job/post` | Recruiter, admin | Publish a job |
| DELETE | `/job/:id` | Recruiter, admin | Delete an owned job |

### Applications and interviews

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/application/apply/:id` | Student | Apply to a job |
| GET | `/application/apply/:id` | Student | Legacy route that also creates an application. Prefer POST. |
| GET | `/application/get` | Student | List personal applications, history, and interview details |
| GET | `/application/:id/applicants` | Recruiter, admin | List applicants for a job |
| POST | `/application/status/:id/update` | Recruiter, admin | Change an application's status |
| POST | `/application/:id/interview` | Recruiter, admin | Schedule an interview for an application |

### Analytics, verification, and notifications

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/analytics/recruiter` | Recruiter, admin | Get hiring metrics for the caller |
| GET | `/analytics/admin` | Admin | Get platform totals and verification lists |
| PATCH | `/analytics/admin/recruiters/:id/verify` | Admin | Set recruiter verification |
| PATCH | `/analytics/admin/companies/:id/verify` | Admin | Set company verification |
| GET | `/analytics/notifications` | Signed in | List personal notifications and unread count |
| PATCH | `/analytics/notifications/read-all` | Signed in | Mark all personal notifications as read |
| PATCH | `/analytics/notifications/:id/read` | Signed in | Mark one notification as read |

## Future Enhancements

- Add integration tests for role permissions, duplicate applications, and demo isolation using a disposable PostgreSQL database.
- Replace the legacy GET application submission route with POST-only writes after migrating clients.
- Introduce versioned database migrations for upgrades to existing installations.
- Populate demo views with isolated, fictional job listings and hiring activity so visitors can explore populated dashboards.
