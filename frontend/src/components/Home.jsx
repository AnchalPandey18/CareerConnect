import { useEffect } from "react";
import Navbar from "./shared/Navbar";
import HeroSection from "./HeroSection";
import CategoryCarousel from "./CategoryCarousel";
import LatestJobs from "./LatestJobs";
import RecommendedJobs from "./RecommendedJobs";
import Footer from "./shared/Footer";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

const Home = () => {
    const { jobs, loading } = useGetAllJobs({ limit: 6 });
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.role === "recruiter") {
            navigate("/admin/companies");
        } else if (user?.role === "admin") {
            navigate("/admin/dashboard");
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <HeroSection />
            <CategoryCarousel />
            {user?.role === "student" && <RecommendedJobs />}
            <LatestJobs jobs={jobs} loading={loading} />
            <Footer />
        </div>
    );
};

export default Home;
