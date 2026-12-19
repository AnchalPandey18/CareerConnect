import { Badge } from "./ui/badge";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Building2, Sparkles } from "lucide-react";

const LatestJobCards = ({ job }) => {
    const navigate = useNavigate();
    return (
        <motion.div
            whileHover={{ y: -6, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            onClick={() => navigate(`/description/${job.id}`)}
            className="group p-6 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30 shadow-sm hover:shadow-md hover:shadow-teal-500/10 hover:border-teal-300 dark:hover:border-teal-700 cursor-pointer transition-all duration-300"
        >
            <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-100 to-teal-100 dark:from-teal-900/40 dark:to-teal-900/40 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                    </div>
                    <div>
                        <h1 className="font-semibold text-foreground text-sm">{job?.company?.name}</h1>
                        <div className="flex items-center gap-1 text-muted-foreground text-xs mt-0.5">
                            <MapPin className="w-3 h-3" />
                            <span>{job?.location || "India"}</span>
                        </div>
                    </div>
                </div>
                {job?.matchPercentage !== undefined && (
                    <Badge className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold gap-1">
                        <Sparkles className="w-3 h-3" />
                        {job.matchPercentage}% Match
                    </Badge>
                )}
            </div>

            <div className="mb-4">
                <h1 className="font-bold text-base text-foreground group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors line-clamp-1">
                    {job?.title}
                </h1>
                <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                    {job?.description}
                </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 text-xs font-semibold px-2.5 py-1">
                    {job?.position} Position{job?.position !== 1 ? "s" : ""}
                </Badge>
                <Badge className="bg-slate-50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 text-xs font-semibold px-2.5 py-1">
                    {job?.jobType}
                </Badge>
                <Badge className="bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 text-xs font-semibold px-2.5 py-1">
                    ₹{job?.salary} LPA
                </Badge>
            </div>
        </motion.div>
    );
};

export default LatestJobCards;
