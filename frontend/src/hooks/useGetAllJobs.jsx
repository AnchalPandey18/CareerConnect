import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

const useGetAllJobs = (filters = {}) => {
    const [jobs, setJobs] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
    const [loading, setLoading] = useState(true);

    const {
        keyword = "",
        location = "",
        jobType = "",
        minSalary = "",
        maxSalary = "",
        experience = "",
        page = 1,
        limit = 12,
    } = filters;

    const fetchJobs = useCallback(async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (keyword) params.set("keyword", keyword);
            if (location) params.set("location", location);
            if (jobType) params.set("jobType", jobType);
            if (minSalary !== "") params.set("minSalary", minSalary);
            if (maxSalary !== "") params.set("maxSalary", maxSalary);
            if (experience !== "") params.set("experience", experience);
            params.set("page", String(page));
            params.set("limit", String(limit));

            const res = await api.get(`/job/get?${params.toString()}`);
            if (res.data?.success) {
                setJobs(res.data.jobs || []);
                if (res.data.pagination) setPagination(res.data.pagination);
            }
        } catch (err) {
            console.error("Failed to fetch jobs:", err);
        } finally {
            setLoading(false);
        }
    }, [keyword, location, jobType, minSalary, maxSalary, experience, page, limit]);

    useEffect(() => {
        fetchJobs();
    }, [fetchJobs]);

    return { jobs, setJobs, pagination, loading, refetch: fetchJobs };
};

export default useGetAllJobs;
