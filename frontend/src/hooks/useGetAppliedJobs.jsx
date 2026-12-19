import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

const useGetAppliedJobs = () => {
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAppliedJobs = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get("/application/get");
            if (res.data?.success) {
                setAppliedJobs(res.data.application || []);
            }
        } catch (err) {
            console.error("Failed to fetch applied jobs:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAppliedJobs();
    }, [fetchAppliedJobs]);

    return { appliedJobs, setAppliedJobs, loading, refetch: fetchAppliedJobs };
};

export default useGetAppliedJobs;
