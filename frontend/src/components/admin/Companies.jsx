import { useState } from "react";
import Navbar from "../shared/Navbar";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import CompaniesTable from "./CompaniesTable";
import { useNavigate } from "react-router-dom";
import useGetAllCompanies from "@/hooks/useGetAllCompanies";

const Companies = () => {
    const { companies, loading } = useGetAllCompanies();
    const [searchText, setSearchText] = useState("");
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-6xl mx-auto my-10 px-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between my-5 gap-4">
                    <Input
                        className="sm:max-w-xs"
                        placeholder="Filter by name"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                    <Button onClick={() => navigate("/admin/companies/create")}>
                        New Company
                    </Button>
                </div>
                <CompaniesTable companies={companies} searchText={searchText} loading={loading} />
            </div>
        </div>
    );
};

export default Companies;
