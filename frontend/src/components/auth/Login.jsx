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
import { Loader2, Mail, Lock, Briefcase, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";
import { validateLoginForm } from "@/lib/validation";
import { handleApiError } from "@/lib/errorHandler";

// Public demo credentials. Seeded by backend/db/seedDemo.js.
const demoAccounts = [
    {
        label: "Demo Student",
        icon: GraduationCap,
        credentials: { role: "student", email: "demo.student@example.com", password: "StudentDemo@26" },
    },
    {
        label: "Demo Recruiter",
        icon: Briefcase,
        credentials: { role: "recruiter", email: "demo.recruiter@example.com", password: "RecruiterDemo@26" },
    },
];

const Login = () => {
    const [input, setInput] = useState({
        email: "",
        password: "",
        role: "",
    });
    const [errors, setErrors] = useState({});
    const [pending, setPending] = useState(null);
    const [demoError, setDemoError] = useState("");
    const loading = pending !== null;
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const changeEventHandler = (e) => {
        setDemoError("");
        const { name, value } = e.target;
        setInput((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const signIn = async (credentials, isDemo = false) => {
        if (loading) return;
        setDemoError("");
        const validationErrors = validateLoginForm(credentials);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            toast.error("Please fix the highlighted errors.");
            return;
        }

        try {
            setPending(isDemo ? credentials.role : "manual");
            setErrors({});
            const res = await api.post("/user/login", {
                ...credentials,
                email: credentials.email.trim(),
            });
            if (res.data.success) {
                setUser(res.data.user);
                toast.success(res.data.message);
                if (res.data.user.role === "admin") {
                    navigate("/admin/dashboard");
                } else if (res.data.user.role === "recruiter") {
                    navigate("/admin/companies");
                } else {
                    navigate("/");
                }
            }
        } catch (error) {
            if (isDemo && error.response?.status === 401) {
                setDemoError("Demo sign-in failed. Ask the site owner to check the demo account setup.");
                return;
            }
            handleApiError(
                error,
                isDemo ? null : setErrors,
                "Unable to sign in. Please check your credentials and try again."
            );
        } finally {
            setPending(null);
        }
    };

    const submitHandler = (event) => {
        event.preventDefault();
        signIn(input);
    };

    const demoLogin = (credentials) => {
        setInput((prev) => ({ ...prev, role: credentials.role }));
        signIn(credentials, true);
    };

    useEffect(() => {
        if (user) {
            if (user.role === "admin") navigate("/admin/dashboard");
            else if (user.role === "recruiter") navigate("/admin/companies");
            else navigate("/");
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="relative flex items-center justify-center min-h-[calc(100vh-64px)] px-4 overflow-hidden">
                <div className="absolute top-10 left-1/4 w-72 h-72 rounded-full bg-teal-300/20 dark:bg-teal-700/10 blur-3xl pointer-events-none" />
                <div className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full bg-teal-300/20 dark:bg-teal-700/10 blur-3xl pointer-events-none" />

                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="w-full max-w-md relative z-10"
                >
                    <div className="bg-white dark:bg-card rounded-3xl shadow-2xl shadow-teal-500/10 border border-slate-200 dark:border-teal-900/30 p-5 sm:p-8">
                        <div className="flex flex-col items-center mb-8">
                            <div className="w-12 h-12 rounded-2xl brand-gradient flex items-center justify-center mb-3 shadow-lg shadow-teal-900/10">
                                <Briefcase className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
                            <p className="text-sm text-muted-foreground mt-1">Sign in to your account</p>
                        </div>

                        <form onSubmit={submitHandler} noValidate className="space-y-4">
                            <div>
                                <Label className="text-sm font-medium text-foreground mb-1.5 block">Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="email"
                                        name="email"
                                        value={input.email}
                                        onChange={changeEventHandler}
                                        placeholder="you@example.com"
                                        aria-invalid={Boolean(errors.email)}
                                        className={`pl-10 h-11 bg-gray-50 dark:bg-teal-950/30 transition-all rounded-xl ${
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
                                <Label className="text-sm font-medium text-foreground mb-1.5 block">Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        type="password"
                                        name="password"
                                        value={input.password}
                                        onChange={changeEventHandler}
                                        placeholder="••••••••"
                                        aria-invalid={Boolean(errors.password)}
                                        className={`pl-10 h-11 bg-gray-50 dark:bg-teal-950/30 transition-all rounded-xl ${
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

                            <div>
                                <Label className="text-sm font-medium text-foreground mb-2 block">I am a</Label>
                                <RadioGroup className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    {["student", "recruiter", "admin"].map((role) => (
                                        <label
                                            key={role}
                                            className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                                                input.role === role
                                                    ? "border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300"
                                                    : errors.role
                                                    ? "border-red-400 dark:border-red-500/70 hover:border-red-500"
                                                    : "border-gray-200 dark:border-teal-900/50 hover:border-teal-300 dark:hover:border-teal-700"
                                            }`}
                                        >
                                            <Input
                                                type="radio"
                                                name="role"
                                                disabled={loading}
                                                value={role}
                                                checked={input.role === role}
                                                onChange={changeEventHandler}
                                                className="sr-only"
                                            />
                                            <span className="text-sm font-medium capitalize">{role}</span>
                                        </label>
                                    ))}
                                </RadioGroup>
                                {errors.role && (
                                    <p className="text-xs text-red-500 mt-1">{errors.role}</p>
                                )}
                            </div>

                            {pending === "manual" ? (
                                <Button className="w-full h-11 brand-gradient text-white rounded-xl" disabled>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                                </Button>
                            ) : (
                                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                                    <Button type="submit" disabled={loading} className="w-full h-11 brand-gradient text-white rounded-xl shadow-lg shadow-teal-900/10 hover:opacity-90">
                                        Sign In
                                    </Button>
                                </motion.div>
                            )}
                        </form>

                        <div className="flex items-center gap-3 my-5 text-xs text-muted-foreground">
                            <span className="flex-1 border-t" />
                            Or try a demo account
                            <span className="flex-1 border-t" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {demoAccounts.map(({ label, icon: Icon, credentials }) => (
                                <Button
                                    key={credentials.role}
                                    type="button"
                                    variant="outline"
                                    disabled={loading}
                                    aria-busy={pending === credentials.role}
                                    onClick={() => demoLogin(credentials)}
                                    className="h-auto min-h-11 flex-col min-[420px]:flex-row gap-1.5 rounded-xl px-1 text-xs sm:text-sm border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200 dark:hover:bg-teal-900/60"
                                >
                                    {pending === credentials.role ? (
                                        <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Icon aria-hidden="true" className="h-4 w-4" />
                                    )}
                                    {label}
                                </Button>
                            ))}
                        </div>
                        <p className="mt-2 text-center text-xs text-muted-foreground">Demo accounts are read-only.</p>
                        {demoError && (
                            <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
                                {demoError}
                            </p>
                        )}

                        <p className="text-center text-sm text-muted-foreground mt-6">
                            Don&apos;t have an account?{" "}
                            <Link to="/signup" className="text-teal-700 dark:text-teal-400 font-semibold hover:underline">
                                Sign up
                            </Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
