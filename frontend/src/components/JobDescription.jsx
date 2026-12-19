import { useEffect, useState } from "react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useParams, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import Navbar from "./shared/Navbar";
import { motion } from "framer-motion";
import {
    MapPin,
    Briefcase,
    DollarSign,
    Users,
    Calendar,
    ArrowLeft,
    CheckCircle2,
    Building2,
    GraduationCap,
    Bookmark,
} from "lucide-react";

const JobDescription = () => {
    const { user } = useAuth();
    const { id: jobId } = useParams();
    const navigate = useNavigate();

    const [singleJob, setSingleJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);

    useEffect(() => {
        const fetchSingleJob = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/job/get/${jobId}`);
                if (res.data?.success) {
                    setSingleJob(res.data.job);
                }
            } catch (err) {
                toast.error(err.response?.data?.message || "Failed to load job details.");
            } finally {
                setLoading(false);
            }
        };
        fetchSingleJob();
    }, [jobId]);

    const applyJobHandler = async () => {
        if (!user) {
            toast.error("Please log in as a student to apply.");
            navigate("/login");
            return;
        }
        try {
            setApplying(true);
            const res = await api.post(`/application/apply/${jobId}`);
            if (res.data?.success) {
                setSingleJob((prev) => ({
                    ...prev,
                    isApplied: true,
                    applicantCount: (prev?.applicantCount || 0) + 1,
                }));
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to apply");
        } finally {
            setApplying(false);
        }
    };

    const toggleBookmark = async () => {
        if (!user) {
            toast.error("Please log in to bookmark jobs.");
            navigate("/login");
            return;
        }
        try {
            const res = await api.post(`/job/bookmark/${jobId}`);
            if (res.data?.success) {
                setSingleJob((prev) => ({ ...prev, isSaved: res.data.saved }));
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update bookmark");
        }
    };

    const daysAgo = singleJob?.createdAt
        ? Math.max(0, Math.floor((Date.now() - new Date(singleJob.createdAt)) / (1000 * 60 * 60 * 24)))
        : 0;

    if (loading || !singleJob) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="flex items-center justify-center h-[80vh]">
                    <div className="text-center">
                        <div className="w-12 h-12 rounded-full border-4 border-teal-500 border-t-transparent animate-spin mx-auto mb-4" />
                        <p className="text-muted-foreground">Loading job details...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-5xl mx-auto px-4 py-10">
                <motion.button
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to jobs
                </motion.button>

                <div className="bg-white dark:bg-card rounded-3xl border border-slate-200 dark:border-teal-900/30 p-5 sm:p-8 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-teal-900/30">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center">
                                    <Building2 className="w-6 h-6 text-teal-700 dark:text-teal-400" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-foreground">{singleJob.title}</h1>
                                    <p className="text-sm text-muted-foreground">{singleJob.company?.name}</p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-4">
                                <Badge className="bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                    {singleJob.position} Positions
                                </Badge>
                                <Badge className="bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                                    {singleJob.jobType}
                                </Badge>
                                <Badge className="bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                                    ₹{singleJob.salary} LPA
                                </Badge>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Button
                                variant="outline"
                                onClick={toggleBookmark}
                                className="rounded-xl gap-2"
                            >
                                <Bookmark className={`w-4 h-4 ${singleJob.isSaved ? "fill-current text-teal-700" : ""}`} />
                                {singleJob.isSaved ? "Saved" : "Save"}
                            </Button>
                            <Button
                                onClick={singleJob.isApplied ? undefined : applyJobHandler}
                                disabled={singleJob.isApplied || applying}
                                className={`rounded-xl px-6 ${
                                    singleJob.isApplied
                                        ? "bg-emerald-600 text-white cursor-not-allowed"
                                        : "brand-gradient text-white hover:opacity-90"
                                }`}
                            >
                                {singleJob.isApplied ? (
                                    <span className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4" /> Already Applied
                                    </span>
                                ) : applying ? (
                                    "Applying..."
                                ) : (
                                    "Apply Now"
                                )}
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b border-slate-200 dark:border-teal-900/30 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="w-4 h-4 text-teal-500" />
                            <span>{singleJob.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <GraduationCap className="w-4 h-4 text-teal-500" />
                            <span>{singleJob.experienceLevel} yrs exp</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Users className="w-4 h-4 text-teal-500" />
                            <span>{singleJob.applicantCount} Applicants</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="w-4 h-4 text-teal-500" />
                            <span>{daysAgo === 0 ? "Posted today" : `${daysAgo} days ago`}</span>
                        </div>
                    </div>

                    <div className="mt-6 space-y-6">
                        <div>
                            <h2 className="font-bold text-lg mb-2 flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-teal-500" /> Job Description
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">{singleJob.description}</p>
                        </div>

                        {singleJob.requirements?.length > 0 && (
                            <div>
                                <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-teal-500" /> Required Skills
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {singleJob.requirements.map((skill, idx) => (
                                        <Badge key={idx} variant="secondary" className="px-3 py-1">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDescription;
