import { useCallback, useEffect, useState } from "react";
import Navbar from "../shared/Navbar";
import ApplicantsTable from "./ApplicantsTable";
import api from "@/lib/api";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

const Applicants = () => {
    const { id } = useParams();
    const [jobWithApplicants, setJobWithApplicants] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAllApplicants = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get(`/application/${id}/applicants`);
            if (res.data?.success) {
                setJobWithApplicants(res.data.job);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load applicants");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchAllApplicants();
    }, [fetchAllApplicants]);

    const applications = jobWithApplicants?.applications || [];

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4">
                <h1 className="font-bold text-xl my-5">
                    Applicants ({applications.length})
                </h1>
                <ApplicantsTable
                    applications={applications}
                    loading={loading}
                    onUpdated={fetchAllApplicants}
                />
            </div>
        </div>
    );
};

export default Applicants;
