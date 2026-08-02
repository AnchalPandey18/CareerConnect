# 💼 MERN Job Portal

A full-stack Job Portal web application built using the **MERN Stack**. It allows recruiters to post job opportunities and students to search and apply for jobs through a secure and user-friendly interface.

---

## 🚀 Features

### 👨‍🎓 Student
- Register and Login
- Secure JWT Authentication
- Browse Available Jobs
- Search Jobs
- Apply to Jobs
- Update Profile
- Upload Profile Photo
- View Applied Jobs

### 🏢 Recruiter
- Register and Login
- Create Company
- Update Company Details
- Post New Jobs
- Edit/Delete Jobs
- View Applicants
- Manage Job Listings

### 🔐 Authentication & Security
- JWT Authentication
- Protected Routes
- Password Hashing using bcrypt
- HTTP-only Cookies
- Role-Based Authorization

---

## 🛠 Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router DOM
- Axios
- Shadcn UI

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- bcrypt.js
- Multer
- Cloudinary
- Cookie Parser
- CORS

---

## 📂 Project Structure

```
mern-job-portal
│
├── frontend
│   ├── src
│   ├── public
│   └── package.json
│
├── backend
│   ├── controllers
│   ├── middlewares
│   ├── models
│   ├── routes
│   ├── utils
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/AnchalPandey18/mern-job-portal.git
```

```bash
cd mern-job-portal
```

---

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Environment Variables

Create a `.env` file inside the **backend** folder.


## 📈 Future Improvements

- Email Verification
- Forgot Password
- Resume Upload
- Notifications
- Saved Jobs
- Admin Dashboard

