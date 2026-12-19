import Navbar from "./shared/Navbar";
import Job from "./Job";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";

const Browse = () => {
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get("keyword") || "";
    const { jobs, setJobs, loading } = useGetAllJobs({ keyword, limit: 24 });

    const handleBookmarkToggle = (jobId, isSaved) => {
        setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, isSaved } : j)));
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 py-10">
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-2 mb-1">
                        <Search className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                        <span className="text-sm font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-widest">
                            Browse All
                        </span>
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">
                        {keyword ? `Results for "${keyword}"` : "All Open Roles"}{" "}
                        <span className="text-xl font-semibold text-muted-foreground">
                            ({jobs.length})
                        </span>
                    </h1>
                </motion.div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="h-56 rounded-2xl bg-gray-100 dark:bg-card animate-pulse"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {jobs.map((job, i) => (
                            <motion.div
                                key={job.id}
                                initial={{ opacity: 0, y: 25 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.05 }}
                            >
                                <Job job={job} onBookmarkToggle={handleBookmarkToggle} />
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Browse;
