import { useState } from "react";
import Navbar from "../shared/Navbar";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { toast } from "sonner";
import { handleApiError } from "@/lib/errorHandler";

const CompanyCreate = () => {
    const navigate = useNavigate();
    const [companyName, setCompanyName] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const registerNewCompany = async () => {
        const trimmed = companyName.trim();
        if (!trimmed) {
            setErrors({ companyName: "Company name is required." });
            toast.error("Please enter a company name.");
            return;
        }
        if (trimmed.length < 2) {
            setErrors({ companyName: "Company name must be at least 2 characters." });
            toast.error("Company name must be at least 2 characters.");
            return;
        }

        try {
            setLoading(true);
            setErrors({});
            const res = await api.post("/company/register", { companyName: trimmed });
            if (res.data?.success) {
                toast.success(res.data.message);
                navigate(`/admin/companies/${res.data.company.id}`);
            }
        } catch (error) {
            handleApiError(error, setErrors, "Failed to register company.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4">
                <div className="my-10">
                    <h1 className="font-bold text-2xl">Your Company Name</h1>
                    <p className="text-muted-foreground">
                        What would you like to name your company? You can change this later.
                    </p>
                </div>

                <Label>Company Name</Label>
                <Input
                    type="text"
                    className={`my-2 ${errors.companyName ? "border-red-500" : ""}`}
                    placeholder="JobHunt, Microsoft etc."
                    value={companyName}
                    onChange={(e) => {
                        setCompanyName(e.target.value);
                        if (errors.companyName) setErrors({});
                    }}
                />
                {errors.companyName && (
                    <p className="text-xs text-red-500 mt-1">{errors.companyName}</p>
                )}
                <div className="flex items-center gap-2 my-10">
                    <Button variant="outline" onClick={() => navigate("/admin/companies")}>
                        Cancel
                    </Button>
                    <Button onClick={registerNewCompany} disabled={loading}>
                        {loading ? "Creating..." : "Continue"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default CompanyCreate;
