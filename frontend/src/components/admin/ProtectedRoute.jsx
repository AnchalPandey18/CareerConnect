import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRoles = ["recruiter", "admin"] }) => {
    const { user, authChecking } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!authChecking && (!user || !allowedRoles.includes(user.role))) {
            navigate("/");
        }
    }, [user, authChecking, allowedRoles, navigate]);

    if (authChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="w-10 h-10 rounded-full border-4 border-teal-500 border-t-transparent animate-spin" />
            </div>
        );
    }

    if (!user || !allowedRoles.includes(user.role)) {
        return null;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
