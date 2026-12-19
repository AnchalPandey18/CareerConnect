import { useEffect, useState } from "react";
import api from "@/lib/api";
import LatestJobCards from "./LatestJobCards";
import { Sparkles } from "lucide-react";

const RecommendedJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecommended = async () => {
            try {
                const res = await api.get("/job/recommended");
                if (res.data?.success) {
                    setJobs(res.data.jobs || []);
                }
            } catch {
                // Ignore if user has no matching skills yet
            } finally {
                setLoading(false);
            }
        };
        fetchRecommended();
    }, []);

    if (loading || jobs.length === 0) return null;

    return (
        <section className="py-14 bg-background">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                        Tailored For Your Skills
                    </span>
                </div>
                <h2 className="text-3xl font-bold text-foreground mb-8">
                    Recommended <span className="gradient-text">For You</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {jobs.map((job) => (
                        <LatestJobCards key={job.id} job={job} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default RecommendedJobs;
