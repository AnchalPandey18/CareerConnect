import { useState } from "react";
import Navbar from "../shared/Navbar";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import AdminJobsTable from "./AdminJobsTable";
import useGetAllAdminJobs from "@/hooks/useGetAllAdminJobs";

const AdminJobs = () => {
    const { adminJobs, loading } = useGetAllAdminJobs();
    const [searchText, setSearchText] = useState("");
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-6xl mx-auto my-10 px-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between my-5 gap-4">
                    <Input
                        className="sm:max-w-xs"
                        placeholder="Filter by name, role"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                    <Button onClick={() => navigate("/admin/jobs/create")}>
                        New Job
                    </Button>
                </div>
                <AdminJobsTable adminJobs={adminJobs} searchText={searchText} loading={loading} />
            </div>
        </div>
    );
};

export default AdminJobs;
