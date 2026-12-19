import { useEffect, useState } from "react";
import Navbar from "../shared/Navbar";
import api from "@/lib/api";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const res = await api.get("/analytics/admin");
            if (res.data?.success) {
                setData(res.data);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to load admin dashboard");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const toggleRecruiterVerification = async (id, current) => {
        try {
            const res = await api.patch(`/analytics/admin/recruiters/${id}/verify`, {
                isVerified: !current,
            });
            if (res.data?.success) {
                toast.success(res.data.message);
                fetchDashboard();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update verification");
        }
    };

    const toggleCompanyVerification = async (id, current) => {
        try {
            const res = await api.patch(`/analytics/admin/companies/${id}/verify`, {
                isVerified: !current,
            });
            if (res.data?.success) {
                toast.success(res.data.message);
                fetchDashboard();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update verification");
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-6xl mx-auto px-4 py-10">
                <div className="flex items-center gap-2 mb-6">
                    <ShieldCheck className="w-6 h-6 text-teal-700" />
                    <h1 className="text-2xl font-bold">Admin Dashboard &amp; Verification</h1>
                </div>

                {loading || !data ? (
                    <p className="text-muted-foreground">Loading platform overview...</p>
                ) : (
                    <div className="space-y-8">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {[
                                { label: "Students", value: data.stats.totalStudents },
                                { label: "Recruiters", value: data.stats.totalRecruiters },
                                { label: "Pending Verify", value: data.stats.pendingRecruiters },
                                { label: "Companies", value: data.stats.totalCompanies },
                                { label: "Jobs", value: data.stats.totalJobs },
                                { label: "Applications", value: data.stats.totalApplications },
                            ].map((s) => (
                                <div
                                    key={s.label}
                                    className="p-4 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30"
                                >
                                    <div className="text-xs text-muted-foreground">{s.label}</div>
                                    <div className="text-2xl font-bold mt-1">{s.value}</div>
                                </div>
                            ))}
                        </div>

                        <div className="p-6 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30">
                            <h2 className="font-bold text-lg mb-4">Recruiter Verification</h2>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Companies</TableHead>
                                        <TableHead>Jobs</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.recruiters.map((r) => (
                                        <TableRow key={r.id}>
                                            <TableCell className="font-medium">{r.fullname}</TableCell>
                                            <TableCell>{r.email}</TableCell>
                                            <TableCell>{r.companyCount}</TableCell>
                                            <TableCell>{r.jobCount}</TableCell>
                                            <TableCell>
                                                <Badge variant={r.isVerified ? "default" : "secondary"}>
                                                    {r.isVerified ? "Verified" : "Pending"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => toggleRecruiterVerification(r.id, r.isVerified)}
                                                >
                                                    {r.isVerified ? "Revoke" : "Verify"}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="p-6 rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-teal-900/30">
                            <h2 className="font-bold text-lg mb-4">Company Verification</h2>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Company</TableHead>
                                        <TableHead>Owner</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.companies.map((c) => (
                                        <TableRow key={c.id}>
                                            <TableCell className="font-medium">{c.name}</TableCell>
                                            <TableCell>{c.ownerName}</TableCell>
                                            <TableCell>{c.location || "—"}</TableCell>
                                            <TableCell>
                                                <Badge variant={c.isVerified ? "default" : "secondary"}>
                                                    {c.isVerified ? "Verified" : "Pending"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => toggleCompanyVerification(c.id, c.isVerified)}
                                                >
                                                    {c.isVerified ? "Revoke" : "Verify"}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
