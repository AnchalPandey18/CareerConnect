import { useState } from "react";
import Navbar from "./shared/Navbar";
import FilterCard from "./FilterCard";
import Job from "./Job";
import useGetAllJobs from "@/hooks/useGetAllJobs";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

const INITIAL_FILTERS = {
    keyword: "",
    location: "",
    jobType: "",
    minSalary: "",
    maxSalary: "",
    page: 1,
    limit: 9,
};

const Jobs = () => {
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const { jobs, setJobs, pagination, loading } = useGetAllJobs(filters);

    const handleFilterChange = (patch) => {
        setFilters((prev) => ({ ...prev, ...patch, page: 1 }));
    };

    const handleClear = () => {
        setFilters(INITIAL_FILTERS);
    };

    const handleBookmarkToggle = (jobId, isSaved) => {
        setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, isSaved } : j)));
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="mb-6"
                >
                    <h1 className="text-3xl font-bold text-foreground">
                        Find Your <span className="gradient-text">Perfect Job</span>
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        {pagination.total} opportunit{pagination.total !== 1 ? "ies" : "y"} available
                    </p>
                </motion.div>

                <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-64 flex-shrink-0">
                        <FilterCard
                            filters={filters}
                            onFilterChange={handleFilterChange}
                            onClear={handleClear}
                        />
                    </div>

                    <div className="flex-1">
                        {loading ? (
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                    <div
                                        key={n}
                                        className="h-56 rounded-2xl bg-gray-100 dark:bg-card animate-pulse"
                                    />
                                ))}
                            </div>
                        ) : jobs.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center py-24 text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center mb-4">
                                    <Briefcase className="w-8 h-8 text-teal-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-foreground">No jobs found</h3>
                                <p className="text-muted-foreground text-sm mt-1">Try adjusting your filters</p>
                            </motion.div>
                        ) : (
                            <>
                                <AnimatePresence>
                                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                                        {jobs.map((job, i) => (
                                            <motion.div
                                                key={job.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ duration: 0.3, delay: i * 0.04 }}
                                            >
                                                <Job job={job} onBookmarkToggle={handleBookmarkToggle} />
                                            </motion.div>
                                        ))}
                                    </div>
                                </AnimatePresence>

                                {pagination.totalPages > 1 && (
                                    <div className="flex items-center justify-center gap-3 mt-8">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={pagination.page <= 1}
                                            onClick={() =>
                                                setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
                                            }
                                        >
                                            <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
                                            Page {pagination.page} of {pagination.totalPages}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={pagination.page >= pagination.totalPages}
                                            onClick={() =>
                                                setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                                            }
                                        >
                                            Next <ChevronRight className="w-4 h-4 ml-1" />
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Jobs;
