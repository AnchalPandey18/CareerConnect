# Architecture & Database Design

## 1. System Architecture Diagram

```mermaid
flowchart LR
    Client["React 18 + Vite Frontend\n(Context API + Custom Hooks + Tailwind/Shadcn)"]
    API["Express.js REST API\n(Helmet + CORS + Cookie Parser + Zod + Multer)"]
    Auth["JWT HTTP-Only Cookie Auth\n& Role-Based Access Control"]
    PG[("PostgreSQL\n(pg Pool + Raw SQL + GIN FTS)")]
    Cloud[("Cloudinary\n(Public Images + Private PDF Resumes)")]

    Client -->|"Axios (withCredentials: true)"| API
    API --> Auth
    Auth --> PG
    API -->|"DataURI Buffer Upload / Signed URLs"| Cloud
```

## 2. Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ COMPANIES : owns
    USERS ||--o{ JOBS : posts
    USERS ||--o{ APPLICATIONS : submits
    USERS ||--o{ SAVED_JOBS : bookmarks
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ USER_SKILLS : has
    SKILLS ||--o{ USER_SKILLS : tagged_in
    COMPANIES ||--o{ JOBS : offers
    JOBS ||--o{ JOB_SKILLS : requires
    SKILLS ||--o{ JOB_SKILLS : required_by
    JOBS ||--o{ APPLICATIONS : receives
    JOBS ||--o{ SAVED_JOBS : saved_in
    APPLICATIONS ||--o{ APPLICATION_STATUS_HISTORY : tracks
    APPLICATIONS ||--o{ INTERVIEWS : schedules
```
