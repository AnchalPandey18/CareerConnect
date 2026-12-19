import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";
import Home from "./components/Home";
import Jobs from "./components/Jobs";
import Browse from "./components/Browse";
import Profile from "./components/Profile";
import JobDescription from "./components/JobDescription";
import SavedJobs from "./components/SavedJobs";
import Companies from "./components/admin/Companies";
import CompanyCreate from "./components/admin/CompanyCreate";
import CompanySetup from "./components/admin/CompanySetup";
import AdminJobs from "./components/admin/AdminJobs";
import PostJob from "./components/admin/PostJob";
import Applicants from "./components/admin/Applicants";
import RecruiterAnalytics from "./components/admin/RecruiterAnalytics";
import AdminDashboard from "./components/admin/AdminDashboard";
import ProtectedRoute from "./components/admin/ProtectedRoute";

const appRouter = createBrowserRouter([
    { path: "/", element: <Home /> },
    { path: "/login", element: <Login /> },
    { path: "/signup", element: <Signup /> },
    { path: "/jobs", element: <Jobs /> },
    { path: "/description/:id", element: <JobDescription /> },
    { path: "/browse", element: <Browse /> },
    {
        path: "/profile",
        element: (
            <ProtectedRoute allowedRoles={["student"]}>
                <Profile />
            </ProtectedRoute>
        ),
    },
    {
        path: "/saved-jobs",
        element: (
            <ProtectedRoute allowedRoles={["student", "recruiter", "admin"]}>
                <SavedJobs />
            </ProtectedRoute>
        ),
    },
    // Recruiter routes
    {
        path: "/admin/companies",
        element: (
            <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
                <Companies />
            </ProtectedRoute>
        ),
    },
    {
        path: "/admin/companies/create",
        element: (
            <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
                <CompanyCreate />
            </ProtectedRoute>
        ),
    },
    {
        path: "/admin/companies/:id",
        element: (
            <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
                <CompanySetup />
            </ProtectedRoute>
        ),
    },
    {
        path: "/admin/jobs",
        element: (
            <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
                <AdminJobs />
            </ProtectedRoute>
        ),
    },
    {
        path: "/admin/jobs/create",
        element: (
            <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
                <PostJob />
            </ProtectedRoute>
        ),
    },
    {
        path: "/admin/jobs/:id/applicants",
        element: (
            <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
                <Applicants />
            </ProtectedRoute>
        ),
    },
    {
        path: "/admin/analytics",
        element: (
            <ProtectedRoute allowedRoles={["recruiter", "admin"]}>
                <RecruiterAnalytics />
            </ProtectedRoute>
        ),
    },
    // Platform Admin route
    {
        path: "/admin/dashboard",
        element: (
            <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
            </ProtectedRoute>
        ),
    },
]);

function App() {
    return (
        <div>
            <RouterProvider router={appRouter} />
        </div>
    );
}

export default App;
