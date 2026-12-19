import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Edit2, Eye, MoreHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminJobsTable = ({ adminJobs = [], searchText = "", loading = false }) => {
    const navigate = useNavigate();

    const filteredJobs = adminJobs.filter((job) => {
        if (!searchText.trim()) return true;
        const q = searchText.toLowerCase();
        return (
            job?.title?.toLowerCase().includes(q) ||
            job?.company?.name?.toLowerCase().includes(q)
        );
    });

    return (
        <div>
            <Table>
                <TableCaption>A list of your recently posted jobs</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>Company Name</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Applicants</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                                Loading jobs...
                            </TableCell>
                        </TableRow>
                    ) : filteredJobs.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                                No jobs posted yet.
                            </TableCell>
                        </TableRow>
                    ) : (
                        filteredJobs.map((job) => (
                            <TableRow key={job.id}>
                                <TableCell>{job?.company?.name}</TableCell>
                                <TableCell className="font-medium">{job?.title}</TableCell>
                                <TableCell>{job?.applicantCount ?? 0}</TableCell>
                                <TableCell>{job?.createdAt?.split("T")[0]}</TableCell>
                                <TableCell className="text-right cursor-pointer">
                                    <Popover>
                                        <PopoverTrigger>
                                            <MoreHorizontal />
                                        </PopoverTrigger>
                                        <PopoverContent className="w-36">
                                            <div
                                                onClick={() => navigate(`/admin/companies/${job?.company?.id}`)}
                                                className="flex items-center gap-2 w-fit cursor-pointer"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                                <span>Edit Company</span>
                                            </div>
                                            <div
                                                onClick={() => navigate(`/admin/jobs/${job.id}/applicants`)}
                                                className="flex items-center w-fit gap-2 cursor-pointer mt-2"
                                            >
                                                <Eye className="w-4 h-4" />
                                                <span>Applicants</span>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

export default AdminJobsTable;
