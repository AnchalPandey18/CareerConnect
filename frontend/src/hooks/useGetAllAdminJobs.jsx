import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

const useGetAllAdminJobs = () => {
    const [adminJobs, setAdminJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAllAdminJobs = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get("/job/getadminjobs");
            if (res.data?.success) {
                setAdminJobs(res.data.jobs || []);
            }
        } catch (err) {
            console.error("Failed to fetch recruiter jobs:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllAdminJobs();
    }, [fetchAllAdminJobs]);

    return { adminJobs, setAdminJobs, loading, refetch: fetchAllAdminJobs };
};

export default useGetAllAdminJobs;
