import { useEffect, useState } from "react";
import Navbar from "../shared/Navbar";
import api from "@/lib/api";
import { BarChart3, Briefcase, Building2, Calendar, Users } from "lucide-react";
import { Badge } from "../ui/badge";

const RecruiterAnalytics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await api.get("/analytics/recruiter");
                if (res.data?.success) {
                    setData(res.data);
                }
            } catch (err) {
                console.error("Failed to fetch recruiter analytics:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    const summaryCards = data
        ? [
              { label: "Companies", value: data.summary.totalCompanies, icon: Building2 },
              { label: "Active Jobs", value: data.summary.totalJobs, icon: Briefcase },
              { label: "Total Applicants", value: data.summary.totalApplications, icon: Users },
              { label: "Scheduled Interviews", value: data.summary.upcomingInterviews, icon: Calendar },
          ]
        : [];

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-6xl mx-auto px-4 py-10">
                <div className="flex items-center gap-2 mb-6">
                    <BarChart3 className="w-6 h-6 text-teal-700" />
                    <h1 className="text-2xl font-bold">Recruiter Analytics Dashboard</h1>
                </div>

                {loading || !data ? (
                    <p className="text-muted-foreground">Loading analytics...</p>
                ) : (
                    <div className="space-y-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {summaryCards.map((card) => {
                                const Icon = card.icon;
                                return (
                                    <div
                                        key={card.label}
                                        className="p-5 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between text-muted-foreground text-xs mb-2">
                                            <span>{card.label}</span>
                                            <Icon className="w-4 h-4 text-teal-500" />
                                        </div>
                                        <div className="text-3xl font-bold">{card.value}</div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30">
                                <h2 className="font-semibold mb-4">Applications by Status</h2>
                                {data.statusBreakdown.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No applications yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {data.statusBreakdown.map((item) => (
                                            <div key={item.status} className="flex items-center justify-between text-sm">
                                                <span className="capitalize font-medium">{item.status}</span>
                                                <Badge variant="secondary">{item.count}</Badge>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="p-6 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30">
                                <h2 className="font-semibold mb-4">Top Performing Jobs</h2>
                                {data.topJobs.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No jobs posted yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {data.topJobs.map((job) => (
                                            <div key={job.id} className="flex items-center justify-between text-sm">
                                                <div>
                                                    <div className="font-medium">{job.title}</div>
                                                    <div className="text-xs text-muted-foreground">{job.company_name}</div>
                                                </div>
                                                <Badge>{job.applicant_count} applicants</Badge>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecruiterAnalytics;
