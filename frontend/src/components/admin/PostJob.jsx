import { useState } from "react";
import Navbar from "../shared/Navbar";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import api from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import useGetAllCompanies from "@/hooks/useGetAllCompanies";
import { validatePostJobForm } from "@/lib/validation";
import { handleApiError } from "@/lib/errorHandler";

const PostJob = () => {
    const [input, setInput] = useState({
        title: "",
        description: "",
        requirements: "",
        salary: "",
        location: "",
        jobType: "",
        experience: "",
        position: 1,
        companyId: "",
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { companies } = useGetAllCompanies();

    const changeEventHandler = (e) => {
        const { name, value } = e.target;
        setInput((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const selectChangeHandler = (value) => {
        const selectedCompany = companies.find((company) => company.name.toLowerCase() === value);
        if (selectedCompany) {
            setInput((prev) => ({ ...prev, companyId: String(selectedCompany.id) }));
            if (errors.companyId) {
                setErrors((prev) => ({ ...prev, companyId: "" }));
            }
        }
    };

    const submitHandler = async (e) => {
        e.preventDefault();
        const validationErrors = validatePostJobForm(input);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            toast.error("Please fix the highlighted errors.");
            return;
        }

        try {
            setLoading(true);
            setErrors({});
            const res = await api.post("/job/post", input);
            if (res.data?.success) {
                toast.success(res.data.message);
                navigate("/admin/jobs");
            }
        } catch (error) {
            handleApiError(error, setErrors, "Failed to post job.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="flex items-center justify-center w-full my-5 px-4">
                <form
                    onSubmit={submitHandler}
                    noValidate
                    className="w-full p-5 sm:p-8 max-w-4xl border border-gray-200 dark:border-zinc-800 shadow-lg rounded-md bg-white dark:bg-zinc-900"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <Label>Title</Label>
                            <Input type="text" name="title" value={input.title} onChange={changeEventHandler} className={`my-1 ${errors.title ? "border-red-500" : ""}`} />
                            {errors.title && <p className="text-xs text-red-500 mt-0.5">{errors.title}</p>}
                        </div>
                        <div>
                            <Label>Description</Label>
                            <Input type="text" name="description" value={input.description} onChange={changeEventHandler} className={`my-1 ${errors.description ? "border-red-500" : ""}`} />
                            {errors.description && <p className="text-xs text-red-500 mt-0.5">{errors.description}</p>}
                        </div>
                        <div>
                            <Label>Skills / Requirements (comma-separated)</Label>
                            <Input type="text" name="requirements" placeholder="React.js, Node.js, SQL" value={input.requirements} onChange={changeEventHandler} className="my-1" />
                        </div>
                        <div>
                            <Label>Salary (LPA)</Label>
                            <Input type="number" name="salary" value={input.salary} onChange={changeEventHandler} className={`my-1 ${errors.salary ? "border-red-500" : ""}`} />
                            {errors.salary && <p className="text-xs text-red-500 mt-0.5">{errors.salary}</p>}
                        </div>
                        <div>
                            <Label>Location</Label>
                            <Input type="text" name="location" value={input.location} onChange={changeEventHandler} className={`my-1 ${errors.location ? "border-red-500" : ""}`} />
                            {errors.location && <p className="text-xs text-red-500 mt-0.5">{errors.location}</p>}
                        </div>
                        <div>
                            <Label>Job Type</Label>
                            <Input type="text" name="jobType" placeholder="Full Time / Remote" value={input.jobType} onChange={changeEventHandler} className={`my-1 ${errors.jobType ? "border-red-500" : ""}`} />
                            {errors.jobType && <p className="text-xs text-red-500 mt-0.5">{errors.jobType}</p>}
                        </div>
                        <div>
                            <Label>Experience Level (Years)</Label>
                            <Input type="number" name="experience" value={input.experience} onChange={changeEventHandler} className={`my-1 ${errors.experience ? "border-red-500" : ""}`} />
                            {errors.experience && <p className="text-xs text-red-500 mt-0.5">{errors.experience}</p>}
                        </div>
                        <div>
                            <Label>No of Positions</Label>
                            <Input type="number" name="position" min={1} value={input.position} onChange={changeEventHandler} className={`my-1 ${errors.position ? "border-red-500" : ""}`} />
                            {errors.position && <p className="text-xs text-red-500 mt-0.5">{errors.position}</p>}
                        </div>
                        {companies.length > 0 && (
                            <div>
                                <Select onValueChange={selectChangeHandler}>
                                    <SelectTrigger className={`w-full ${errors.companyId ? "border-red-500" : ""}`}>
                                        <SelectValue placeholder="Select a Company" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {companies.map((company) => (
                                                <SelectItem key={company.id} value={company.name.toLowerCase()}>
                                                    {company.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {errors.companyId && <p className="text-xs text-red-500 mt-1">{errors.companyId}</p>}
                            </div>
                        )}
                    </div>
                    {loading ? (
                        <Button className="w-full my-4" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                        </Button>
                    ) : (
                        <Button type="submit" className="w-full my-4">
                            Post New Job
                        </Button>
                    )}
                    {companies.length === 0 && (
                        <p className="text-xs text-red-600 font-bold text-center my-3">
                            *Please register a company first before posting a job
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
};

export default PostJob;
