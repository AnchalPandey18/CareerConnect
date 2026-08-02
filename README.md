# MERN Job Portal

A full-stack Job Portal application built using the MERN stack where recruiters can post jobs and students can apply for them.

## Features

- User Authentication (JWT)
- Student & Recruiter Roles
- Recruiter Dashboard
- Create, Update & Delete Jobs
- Apply for Jobs
- Company Management
- Profile Management
- Protected Routes
- Image Upload using Cloudinary
- Responsive UI

## Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router
- Axios
- Shadcn UI

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- Bcrypt
- Cookie Parser
- Multer
- Cloudinary

## Folder Structure

```
mern-job-portal/
│
├── frontend/
├── backend/
└── README.md
```

## Installation

### Clone the repository

```bash
git clone https://github.com/YourUsername/mern-job-portal.git
cd mern-job-portal
```

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file inside the backend folder.

```
PORT=
MONGO_URI=
SECRET_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Never commit your `.env` file.
