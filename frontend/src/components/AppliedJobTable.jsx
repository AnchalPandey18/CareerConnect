import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { CalendarClock } from "lucide-react";

const STATUS_CLASSES = {
    pending: "bg-gray-500 text-white",
    reviewed: "bg-blue-500 text-white",
    shortlisted: "bg-indigo-600 text-white",
    interview: "bg-amber-500 text-white",
    accepted: "bg-emerald-600 text-white",
    rejected: "bg-red-500 text-white",
};

const AppliedJobTable = ({ appliedJobs = [], loading = false }) => {
    if (loading) {
        return <p className="text-sm text-muted-foreground py-4">Loading applied jobs...</p>;
    }

    return (
        <Table>
            <TableCaption>A list of your applied jobs and status updates</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Job Role</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>History &amp; Interview</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {appliedJobs.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                            You haven&apos;t applied to any jobs yet.
                        </TableCell>
                    </TableRow>
                ) : (
                    appliedJobs.map((appliedJob) => (
                        <TableRow key={appliedJob.id}>
                            <TableCell>{appliedJob.createdAt?.split("T")[0]}</TableCell>
                            <TableCell className="font-medium">{appliedJob.job?.title}</TableCell>
                            <TableCell>{appliedJob.job?.company?.name}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                                {appliedJob.statusHistory?.length > 0 && (
                                    <div>
                                        {appliedJob.statusHistory.map((h) => h.status).join(" → ")}
                                    </div>
                                )}
                                {appliedJob.interview && (
                                    <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 mt-1">
                                        <CalendarClock className="w-3.5 h-3.5" />
                                        <span>
                                            {new Date(appliedJob.interview.scheduledAt).toLocaleString()}
                                            {appliedJob.interview.meetingLink ? ` • ${appliedJob.interview.meetingLink}` : ""}
                                        </span>
                                    </div>
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                <Badge className={`capitalize ${STATUS_CLASSES[appliedJob.status] || "bg-gray-500"}`}>
                                    {appliedJob.status}
                                </Badge>
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    );
};

export default AppliedJobTable;
