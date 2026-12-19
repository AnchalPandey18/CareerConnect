import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

const useGetAllCompanies = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCompanies = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get("/company/get");
            if (res.data?.success) {
                setCompanies(res.data.companies || []);
            }
        } catch (err) {
            console.error("Failed to fetch companies:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCompanies();
    }, [fetchCompanies]);

    return { companies, setCompanies, loading, refetch: fetchCompanies };
};

export default useGetAllCompanies;
