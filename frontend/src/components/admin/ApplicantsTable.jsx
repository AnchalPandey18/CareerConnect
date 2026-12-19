import { useState } from "react";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Calendar, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { API_BASE_URL } from "@/utils/constant";

const STATUS_OPTIONS = ["Reviewed", "Shortlisted", "Accepted", "Rejected"];

const ApplicantsTable = ({ applications = [], loading = false, onUpdated }) => {
    const [interviewTarget, setInterviewTarget] = useState(null);
    const [interviewForm, setInterviewForm] = useState({
        scheduledAt: "",
        meetingLink: "",
        location: "Online",
        notes: "",
    });
    const [submitting, setSubmitting] = useState(false);

    const statusHandler = async (status, applicationId) => {
        try {
            const res = await api.post(`/application/status/${applicationId}/update`, { status });
            if (res.data?.success) {
                toast.success(res.data.message);
                onUpdated?.();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update status");
        }
    };

    const scheduleInterviewHandler = async (e) => {
        e.preventDefault();
        if (!interviewTarget) return;
        try {
            setSubmitting(true);
            const res = await api.post(`/application/${interviewTarget.id}/interview`, interviewForm);
            if (res.data?.success) {
                toast.success(res.data.message);
                setInterviewTarget(null);
                setInterviewForm({ scheduledAt: "", meetingLink: "", location: "Online", notes: "" });
                onUpdated?.();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to schedule interview");
        } finally {
            setSubmitting(false);
        }
    };

    const baseOrigin = API_BASE_URL.replace(/\/api\/v1$/, "");

    return (
        <div>
            <Table>
                <TableCaption>A list of applicants for this job</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Resume</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Applied Date</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                                Loading applicants...
                            </TableCell>
                        </TableRow>
                    ) : applications.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                                No applicants yet.
                            </TableCell>
                        </TableRow>
                    ) : (
                        applications.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item?.applicant?.fullname}</TableCell>
                                <TableCell>{item?.applicant?.email}</TableCell>
                                <TableCell>{item?.applicant?.phoneNumber}</TableCell>
                                <TableCell>
                                    {item?.applicant?.profile?.resume ? (
                                        <a
                                            className="text-blue-600 hover:underline cursor-pointer"
                                            href={`${baseOrigin}${item.applicant.profile.resume}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {item.applicant.profile.resumeOriginalName || "View Resume"}
                                        </a>
                                    ) : (
                                        <span>NA</span>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <Badge variant="secondary" className="capitalize">
                                        {item.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{item?.createdAt?.split("T")[0]}</TableCell>
                                <TableCell className="text-right cursor-pointer">
                                    <Popover>
                                        <PopoverTrigger>
                                            <MoreHorizontal />
                                        </PopoverTrigger>
                                        <PopoverContent className="w-44">
                                            {STATUS_OPTIONS.map((status) => (
                                                <div
                                                    onClick={() => statusHandler(status, item.id)}
                                                    key={status}
                                                    className="flex w-full items-center py-1.5 px-2 rounded hover:bg-muted cursor-pointer text-sm"
                                                >
                                                    <span>Mark {status}</span>
                                                </div>
                                            ))}
                                            <div
                                                onClick={() => setInterviewTarget(item)}
                                                className="flex w-full items-center gap-2 py-1.5 px-2 rounded hover:bg-muted cursor-pointer text-sm text-teal-700 font-medium mt-1 border-t pt-2"
                                            >
                                                <Calendar className="w-3.5 h-3.5" />
                                                <span>Schedule Interview</span>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            <Dialog open={Boolean(interviewTarget)} onOpenChange={(open) => !open && setInterviewTarget(null)}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>
                            Schedule Interview — {interviewTarget?.applicant?.fullname}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={scheduleInterviewHandler} className="space-y-4">
                        <div>
                            <Label>Date &amp; Time</Label>
                            <Input
                                type="datetime-local"
                                required
                                value={interviewForm.scheduledAt}
                                onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Meeting Link (optional)</Label>
                            <Input
                                type="url"
                                placeholder="https://meet.google.com/..."
                                value={interviewForm.meetingLink}
                                onChange={(e) => setInterviewForm({ ...interviewForm, meetingLink: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Location</Label>
                            <Input
                                type="text"
                                value={interviewForm.location}
                                onChange={(e) => setInterviewForm({ ...interviewForm, location: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Notes</Label>
                            <Input
                                type="text"
                                placeholder="Technical round with engineering lead"
                                value={interviewForm.notes}
                                onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={submitting} className="w-full brand-gradient text-white">
                                {submitting ? "Scheduling..." : "Confirm Interview"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ApplicantsTable;
