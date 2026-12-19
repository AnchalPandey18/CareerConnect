import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { toast } from "sonner";
import {
    ALLOWED_RESUME_TYPES,
    validateFile,
    validateProfileForm,
} from "@/lib/validation";
import { handleApiError } from "@/lib/errorHandler";

const UpdateProfileDialog = ({ open, setOpen }) => {
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const { user, setUser } = useAuth();

    const [input, setInput] = useState({
        fullname: "",
        email: "",
        phoneNumber: "",
        bio: "",
        skills: "",
        file: null,
    });

    useEffect(() => {
        if (user) {
            setInput({
                fullname: user.fullname || "",
                email: user.email || "",
                phoneNumber: user.phoneNumber || "",
                bio: user.profile?.bio || "",
                skills: (user.profile?.skills || []).join(", "),
                file: null,
            });
            setErrors({});
        }
    }, [user, open]);

    const changeEventHandler = (e) => {
        const { name, value } = e.target;
        setInput((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const fileChangeHandler = (e) => {
        const file = e.target.files?.[0] || null;
        if (!file) {
            setInput((prev) => ({ ...prev, file: null }));
            setErrors((prev) => ({ ...prev, file: "" }));
            return;
        }
        const fileError = validateFile(file, {
            allowedTypes: ALLOWED_RESUME_TYPES,
            typeErrorMessage: "Only PDF files are allowed for resumes.",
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
        const validationErrors = validateProfileForm(input);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            toast.error("Please fix the highlighted errors.");
            return;
        }

        const formData = new FormData();
        formData.append("fullname", input.fullname.trim());
        formData.append("email", input.email.trim());
        formData.append("phoneNumber", input.phoneNumber.trim());
        formData.append("bio", input.bio);
        formData.append("skills", input.skills);
        if (input.file instanceof File) {
            formData.append("file", input.file);
        }

        try {
            setLoading(true);
            setErrors({});
            const res = await api.post("/user/profile/update", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (res.data?.success) {
                setUser(res.data.user);
                toast.success(res.data.message);
                setOpen(false);
            }
        } catch (error) {
            handleApiError(error, setErrors, "Failed to update profile.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                    <DialogTitle>Update Profile</DialogTitle>
                </DialogHeader>
                <form onSubmit={submitHandler} noValidate>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label htmlFor="fullname" className="text-right pt-2.5">Name</Label>
                            <div className="col-span-3">
                                <Input id="fullname" name="fullname" value={input.fullname} onChange={changeEventHandler} className={errors.fullname ? "border-red-500" : ""} />
                                {errors.fullname && <p className="text-xs text-red-500 mt-1">{errors.fullname}</p>}
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label htmlFor="email" className="text-right pt-2.5">Email</Label>
                            <div className="col-span-3">
                                <Input id="email" name="email" type="email" value={input.email} onChange={changeEventHandler} className={errors.email ? "border-red-500" : ""} />
                                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label htmlFor="phoneNumber" className="text-right pt-2.5">Number</Label>
                            <div className="col-span-3">
                                <Input id="phoneNumber" name="phoneNumber" value={input.phoneNumber} onChange={changeEventHandler} className={errors.phoneNumber ? "border-red-500" : ""} />
                                {errors.phoneNumber && <p className="text-xs text-red-500 mt-1">{errors.phoneNumber}</p>}
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label htmlFor="bio" className="text-right pt-2.5">Bio</Label>
                            <div className="col-span-3">
                                <Input id="bio" name="bio" value={input.bio} onChange={changeEventHandler} className={errors.bio ? "border-red-500" : ""} />
                                {errors.bio && <p className="text-xs text-red-500 mt-1">{errors.bio}</p>}
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="skills" className="text-right">Skills</Label>
                            <Input id="skills" name="skills" placeholder="React.js, Node.js, SQL" value={input.skills} onChange={changeEventHandler} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-start gap-4">
                            <Label htmlFor="file" className="text-right pt-2.5">Resume (PDF)</Label>
                            <div className="col-span-3">
                                <Input id="file" name="file" type="file" accept="application/pdf" onChange={fileChangeHandler} className={errors.file ? "border-red-500" : ""} />
                                {errors.file && <p className="text-xs text-red-500 mt-1">{errors.file}</p>}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={loading} className="w-full brand-gradient text-white">
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default UpdateProfileDialog;
