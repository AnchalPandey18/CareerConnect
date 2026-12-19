import { useEffect, useState } from "react";
import Navbar from "./shared/Navbar";
import Job from "./Job";
import api from "@/lib/api";
import { Bookmark } from "lucide-react";

const SavedJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSaved = async () => {
            try {
                const res = await api.get("/job/saved");
                if (res.data?.success) {
                    setJobs(res.data.jobs || []);
                }
            } catch (err) {
                console.error("Failed to fetch saved jobs:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSaved();
    }, []);

    const handleBookmarkToggle = (jobId, isSaved) => {
        if (!isSaved) {
            setJobs((prev) => prev.filter((j) => j.id !== jobId));
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 py-10">
                <div className="flex items-center gap-2 mb-2">
                    <Bookmark className="w-5 h-5 text-teal-700" />
                    <span className="text-sm font-semibold text-teal-700 uppercase tracking-widest">
                        Bookmarks
                    </span>
                </div>
                <h1 className="text-3xl font-bold text-foreground mb-8">
                    Saved Jobs ({jobs.length})
                </h1>

                {loading ? (
                    <p className="text-muted-foreground">Loading saved jobs...</p>
                ) : jobs.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-card rounded-2xl border border-slate-200 dark:border-teal-900/30">
                        <p className="text-muted-foreground">You haven&apos;t bookmarked any jobs yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {jobs.map((job) => (
                            <Job key={job.id} job={job} onBookmarkToggle={handleBookmarkToggle} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SavedJobs;
