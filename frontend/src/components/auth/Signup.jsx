import { useEffect, useState } from "react";
import Navbar from "../shared/Navbar";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { RadioGroup } from "../ui/radio-group";
import { Button } from "../ui/button";
import { Link, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Mail, Lock, Phone, User, ImagePlus, Briefcase } from "lucide-react";
import { motion } from "framer-motion";
import {
    ALLOWED_IMAGE_TYPES,
    validateFile,
    validateSignupForm,
} from "@/lib/validation";
import { handleApiError } from "@/lib/errorHandler";

const Signup = () => {
    const [input, setInput] = useState({
        fullname: "",
        email: "",
        phoneNumber: "",
        password: "",
        role: "",
        file: null,
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();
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
        const validationErrors = validateSignupForm(input);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            toast.error("Please fix the highlighted errors.");
            return;
        }

        const formData = new FormData();
        formData.append("fullname", input.fullname.trim());
        formData.append("email", input.email.trim());
        formData.append("phoneNumber", input.phoneNumber.trim());
        formData.append("password", input.password);
        formData.append("role", input.role);
        if (input.file) formData.append("file", input.file);

        try {
            setLoading(true);
            setErrors({});
            const res = await api.post("/user/register", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (res.data.success) {
                toast.success(res.data.message);
                navigate("/login");
            }
        } catch (error) {
            handleApiError(
                error,
                setErrors,
                "Unable to create account. Please check your details and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) navigate("/");
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="relative flex items-center justify-center min-h-[calc(100vh-64px)] px-4 py-10 overflow-hidden">
                <div className="absolute top-10 right-1/4 w-72 h-72 rounded-full bg-teal-300/20 dark:bg-teal-700/10 blur-3xl pointer-events-none" />
                <div className="absolute bottom-10 left-1/4 w-96 h-96 rounded-full bg-slate-300/10 dark:bg-slate-700/10 blur-3xl pointer-events-none" />

                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="w-full max-w-lg relative z-10"
                >
                    <div className="bg-white dark:bg-card rounded-3xl shadow-2xl shadow-teal-500/10 border border-slate-200 dark:border-teal-900/30 p-5 sm:p-8">
                        <div className="flex flex-col items-center mb-7">
                            <div className="w-12 h-12 rounded-2xl brand-gradient flex items-center justify-center mb-3 shadow-lg shadow-teal-900/10">
                                <Briefcase className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-foreground">Create account</h1>
                            <p className="text-sm text-muted-foreground mt-1">Start your career journey today</p>
                        </div>

                        <form onSubmit={submitHandler} noValidate className="space-y-4">
                            <div>
                                <Label className="text-sm font-medium mb-1.5 block">Full Name</Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="text"
                                        name="fullname"
                                        value={input.fullname}
                                        onChange={changeEventHandler}
                                        placeholder="John Doe"
                                        aria-invalid={Boolean(errors.fullname)}
                                        className={`pl-10 h-11 bg-gray-50 dark:bg-teal-950/30 rounded-xl transition-all ${
                                            errors.fullname
                                                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                                                : "border-gray-200 dark:border-teal-900/50 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                        }`}
                                    />
                                </div>
                                {errors.fullname && (
                                    <p className="text-xs text-red-500 mt-1">{errors.fullname}</p>
                                )}
                            </div>

                            <div>
                                <Label className="text-sm font-medium mb-1.5 block">Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="email"
                                        name="email"
                                        value={input.email}
                                        onChange={changeEventHandler}
                                        placeholder="you@example.com"
                                        aria-invalid={Boolean(errors.email)}
                                        className={`pl-10 h-11 bg-gray-50 dark:bg-teal-950/30 rounded-xl transition-all ${
                                            errors.email
                                                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                                                : "border-gray-200 dark:border-teal-900/50 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                        }`}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <Label className="text-sm font-medium mb-1.5 block">Phone Number</Label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="text"
                                        name="phoneNumber"
                                        value={input.phoneNumber}
                                        onChange={changeEventHandler}
                                        placeholder="9876543210"
                                        aria-invalid={Boolean(errors.phoneNumber)}
                                        className={`pl-10 h-11 bg-gray-50 dark:bg-teal-950/30 rounded-xl transition-all ${
                                            errors.phoneNumber
                                                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                                                : "border-gray-200 dark:border-teal-900/50 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                        }`}
                                    />
                                </div>
                                {errors.phoneNumber && (
                                    <p className="text-xs text-red-500 mt-1">{errors.phoneNumber}</p>
                                )}
                            </div>

                            <div>
                                <Label className="text-sm font-medium mb-1.5 block">Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="password"
                                        name="password"
                                        value={input.password}
                                        onChange={changeEventHandler}
                                        placeholder="••••••••"
                                        aria-invalid={Boolean(errors.password)}
                                        className={`pl-10 h-11 bg-gray-50 dark:bg-teal-950/30 rounded-xl transition-all ${
                                            errors.password
                                                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                                                : "border-gray-200 dark:border-teal-900/50 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                        }`}
                                    />
                                </div>
                                {errors.password && (
                                    <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium mb-2 block">I am a</Label>
                                    <RadioGroup className="flex flex-col gap-2">
                                        {["student", "recruiter"].map((role) => (
                                            <label
                                                key={role}
                                                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border-2 cursor-pointer transition-all text-sm font-medium capitalize ${
                                                    input.role === role
                                                        ? "border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300"
                                                        : errors.role
                                                        ? "border-red-400 dark:border-red-500/70 hover:border-red-500"
                                                        : "border-gray-200 dark:border-teal-900/50 hover:border-teal-300"
                                                }`}
                                            >
                                                <Input
                                                    type="radio"
                                                    name="role"
                                                    value={role}
                                                    checked={input.role === role}
                                                    onChange={changeEventHandler}
                                                    className="sr-only"
                                                />
                                                {role}
                                            </label>
                                        ))}
                                    </RadioGroup>
                                    {errors.role && (
                                        <p className="text-xs text-red-500 mt-1">{errors.role}</p>
                                    )}
                                </div>

                                <div>
                                    <Label className="text-sm font-medium mb-2 block">Profile Photo</Label>
                                    <label
                                        className={`flex flex-col items-center justify-center h-[88px] border-2 border-dashed rounded-xl cursor-pointer transition-all bg-gray-50 dark:bg-teal-950/20 gap-1 ${
                                            errors.file
                                                ? "border-red-500 hover:border-red-600"
                                                : "border-gray-200 dark:border-teal-900/50 hover:border-teal-400 dark:hover:border-teal-600"
                                        }`}
                                    >
                                        <ImagePlus className="w-5 h-5 text-muted-foreground" />
                                        <span className="text-xs text-muted-foreground text-center px-2">
                                            {input.file ? `${input.file.name.substring(0, 12)}…` : "Upload photo"}
                                        </span>
                                        <Input
                                            accept="image/png,image/jpeg,image/webp"
                                            type="file"
                                            onChange={changeFileHandler}
                                            className="hidden"
                                        />
                                    </label>
                                    {errors.file && (
                                        <p className="text-xs text-red-500 mt-1">{errors.file}</p>
                                    )}
                                </div>
                            </div>

                            {loading ? (
                                <Button className="w-full h-11 brand-gradient text-white rounded-xl" disabled>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...
                                </Button>
                            ) : (
                                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                                    <Button type="submit" className="w-full h-11 brand-gradient text-white rounded-xl shadow-lg shadow-teal-900/10 hover:opacity-90">
                                        Create Account
                                    </Button>
                                </motion.div>
                            )}
                        </form>

                        <p className="text-center text-sm text-muted-foreground mt-5">
                            Already have an account?{" "}
                            <Link to="/login" className="text-teal-700 dark:text-teal-400 font-semibold hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Signup;
