import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";

const useGetCompanyById = (companyId) => {
    const [singleCompany, setSingleCompany] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchSingleCompany = useCallback(async () => {
        if (!companyId) return;
        try {
            setLoading(true);
            const res = await api.get(`/company/get/${companyId}`);
            if (res.data?.success) {
                setSingleCompany(res.data.company);
            }
        } catch (err) {
            console.error("Failed to fetch company:", err);
        } finally {
            setLoading(false);
        }
    }, [companyId]);

    useEffect(() => {
        fetchSingleCompany();
    }, [fetchSingleCompany]);

    return { singleCompany, setSingleCompany, loading, refetch: fetchSingleCompany };
};

export default useGetCompanyById;
