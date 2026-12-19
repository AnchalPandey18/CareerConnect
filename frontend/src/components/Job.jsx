import { useState } from "react";
import { Button } from "./ui/button";
import { Bookmark, MapPin, Clock, Building2, Sparkles } from "lucide-react";
import { Avatar, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const Job = ({ job, onBookmarkToggle }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [saving, setSaving] = useState(false);

    const daysAgo = job?.createdAt
        ? Math.max(0, Math.floor((Date.now() - new Date(job.createdAt)) / (1000 * 60 * 60 * 24)))
        : 0;

    const handleBookmark = async (e) => {
        e.stopPropagation();
        if (!user) {
            toast.error("Please log in to bookmark jobs.");
            navigate("/login");
            return;
        }
        try {
            setSaving(true);
            const res = await api.post(`/job/bookmark/${job.id}`);
            if (res.data?.success) {
                toast.success(res.data.message);
                onBookmarkToggle?.(job.id, res.data.saved);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update bookmark");
        } finally {
            setSaving(false);
        }
    };

    return (
        <motion.div
            whileHover={{ y: -5, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="group p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30 shadow-sm hover:shadow-md hover:shadow-teal-500/10 hover:border-teal-300 dark:hover:border-teal-700 transition-all duration-300 flex flex-col justify-between h-full"
        >
            <div>
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center overflow-hidden flex-shrink-0">
                            {job?.company?.logo ? (
                                <Avatar className="w-9 h-9">
                                    <AvatarImage src={job.company.logo} />
                                </Avatar>
                            ) : (
                                <Building2 className="w-5 h-5 text-teal-500" />
                            )}
                        </div>
                        <div>
                            <h1 className="font-semibold text-sm text-foreground">{job?.company?.name}</h1>
                            <div className="flex items-center gap-1 text-muted-foreground text-xs mt-0.5">
                                <MapPin className="w-3 h-3" />
                                <span>{job?.location || "India"}</span>
                            </div>
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        disabled={saving}
                        onClick={handleBookmark}
                        aria-label="Bookmark job"
                        className={`w-8 h-8 flex items-center justify-center rounded-full border transition-all ${
                            job?.isSaved
                                ? "border-teal-500 bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300"
                                : "border-gray-200 dark:border-teal-900/50 hover:border-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 text-muted-foreground hover:text-teal-700"
                        }`}
                    >
                        <Bookmark className={`w-4 h-4 ${job?.isSaved ? "fill-current" : ""}`} />
                    </motion.button>
                </div>

                <div className="mb-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <h1 className="font-bold text-base text-foreground group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors line-clamp-1">
                            {job?.title}
                        </h1>
                        {job?.matchPercentage !== undefined && (
                            <Badge className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] gap-1 shrink-0">
                                <Sparkles className="w-3 h-3" />
                                {job.matchPercentage}%
                            </Badge>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {job?.description}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                    <Badge className="bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-semibold px-2.5 py-1">
                        {job?.position} Position{job?.position !== 1 ? "s" : ""}
                    </Badge>
                    <Badge className="bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 text-xs font-semibold px-2.5 py-1">
                        {job?.jobType}
                    </Badge>
                    <Badge className="bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-semibold px-2.5 py-1">
                        ₹{job?.salary} LPA
                    </Badge>
                </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-teal-900/20">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{daysAgo === 0 ? "Today" : `${daysAgo}d ago`}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        onClick={() => navigate(`/description/${job.id}`)}
                        variant="outline"
                        size="sm"
                        className="text-xs border-teal-200 dark:border-teal-800 hover:border-teal-500"
                    >
                        Details
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};

export default Job;
