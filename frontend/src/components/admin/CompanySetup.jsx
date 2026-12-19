import { useEffect, useState } from "react";
import Navbar from "../shared/Navbar";
import { Button } from "../ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import api from "@/lib/api";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import useGetCompanyById from "@/hooks/useGetCompanyById";
import {
    ALLOWED_IMAGE_TYPES,
    validateCompanySetupForm,
    validateFile,
} from "@/lib/validation";
import { handleApiError } from "@/lib/errorHandler";

const CompanySetup = () => {
    const { id } = useParams();
    const { singleCompany } = useGetCompanyById(id);
    const [input, setInput] = useState({
        name: "",
        description: "",
        website: "",
        location: "",
        file: null,
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const changeEventHandler = (e) => {
        const { name, value } = e.target;
        setInput((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const changeFileHandler = (e) => {
        const file = e.target.files?.[0] || null;
        if (!file) {
            setInput((prev) => ({ ...prev, file: null }));
            setErrors((prev) => ({ ...prev, file: "" }));
            return;
        }
        const fileError = validateFile(file, {
            allowedTypes: ALLOWED_IMAGE_TYPES,
            typeErrorMessage: "Only JPEG, PNG, and WebP images are allowed.",
        });
        if (fileError) {
            setInput((prev) => ({ ...prev, file: null }));
            setErrors((prev) => ({ ...prev, file: fileError }));
            e.target.value = "";
            return;
        }
        setInput((prev) => ({ ...prev, file }));
        setErrors((prev) => ({ ...prev, file: "" }));
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        const validationErrors = validateCompanySetupForm(input);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            toast.error("Please fix the highlighted errors.");
            return;
        }

        const formData = new FormData();
        formData.append("name", input.name.trim());
        formData.append("description", input.description);
        formData.append("website", input.website.trim());
        formData.append("location", input.location.trim());
        if (input.file instanceof File) {
            formData.append("file", input.file);
        }

        try {
            setLoading(true);
            setErrors({});
            const res = await api.put(`/company/update/${id}`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (res.data?.success) {
                toast.success(res.data.message);
                navigate("/admin/companies");
            }
        } catch (error) {
            handleApiError(error, setErrors, "Failed to update company.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (singleCompany) {
            setInput({
                name: singleCompany.name || "",
                description: singleCompany.description || "",
                website: singleCompany.website || "",
                location: singleCompany.location || "",
                file: null,
            });
        }
    }, [singleCompany]);

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-xl mx-auto my-10 px-5 bg-card border rounded-2xl shadow-sm">
                <form onSubmit={submitHandler} noValidate>
                    <div className="flex items-center gap-3 py-6">
                        <Button
                            type="button"
                            onClick={() => navigate("/admin/companies")}
                            variant="outline"
                            className="flex items-center gap-2 text-muted-foreground font-semibold"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back</span>
                        </Button>
                        <h1 className="font-bold text-xl">Company Setup</h1>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <Label>Company Name</Label>
                            <Input type="text" name="name" value={input.name} onChange={changeEventHandler} className={errors.name ? "border-red-500" : ""} />
                            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                        </div>
                        <div>
                            <Label>Description</Label>
                            <Input type="text" name="description" value={input.description} onChange={changeEventHandler} className={errors.description ? "border-red-500" : ""} />
                            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
                        </div>
                        <div>
                            <Label>Website</Label>
                            <Input type="text" name="website" value={input.website} onChange={changeEventHandler} placeholder="https://example.com" className={errors.website ? "border-red-500" : ""} />
                            {errors.website && <p className="text-xs text-red-500 mt-1">{errors.website}</p>}
                        </div>
                        <div>
                            <Label>Location</Label>
                            <Input type="text" name="location" value={input.location} onChange={changeEventHandler} className={errors.location ? "border-red-500" : ""} />
                            {errors.location && <p className="text-xs text-red-500 mt-1">{errors.location}</p>}
                        </div>
                        <div>
                            <Label>Logo</Label>
                            <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={changeFileHandler} className={errors.file ? "border-red-500" : ""} />
                            {errors.file && <p className="text-xs text-red-500 mt-1">{errors.file}</p>}
                        </div>
                    </div>
                    {loading ? (
                        <Button className="w-full my-4" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                        </Button>
                    ) : (
                        <Button type="submit" className="w-full my-4">
                            Update
                        </Button>
                    )}
                </form>
            </div>
        </div>
    );
};

export default CompanySetup;
