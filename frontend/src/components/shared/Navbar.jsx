import { useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Button } from "../ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { LogOut, User2, Sun, Moon, Bell, Bookmark, BarChart3, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import useNotifications from "@/hooks/useNotifications";

const Navbar = () => {
    const { user, logout } = useAuth();
    const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();
    const [scrolled, setScrolled] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const logoutHandler = async () => {
        try {
            await logout();
            navigate("/");
            toast.success("Logged out successfully.");
        } catch {
            toast.error("Logout failed");
        }
    };

    const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

    return (
        <motion.nav
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className={`sticky top-0 z-50 w-full transition-all duration-300 ${
                scrolled
                    ? "bg-white/80 dark:bg-[#102640]/80 backdrop-blur-xl shadow-lg shadow-teal-500/5 border-b border-teal-100/30 dark:border-teal-900/30"
                    : "bg-card border-b"
            }`}
        >
            <div className="flex items-center justify-between mx-auto max-w-7xl relative max-[359px]:flex-wrap max-[359px]:justify-center max-[359px]:gap-2 pt-3 pb-14 lg:py-4 px-3 sm:px-5">
                <Link to="/">
                    <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2">
                        <img className="hidden min-[400px]:block" src="/career.svg" alt="" width="32" height="32" />
                        <span className="text-base min-[400px]:text-lg sm:text-2xl font-bold tracking-tight">
                            Career<span className="gradient-text">Connect</span>
                        </span>
                    </motion.div>
                </Link>

                <div className="flex items-center gap-1 sm:gap-5">
                    <ul className="absolute inset-x-0 bottom-0 h-11 flex justify-evenly border-t lg:border-0 lg:static font-medium items-center lg:gap-7 text-sm">
                        {user?.role === "admin" ? (
                            <li>
                                <Link
                                    to="/admin/dashboard"
                                    className="nav-link flex items-center gap-1.5 text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors"
                                >
                                    <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                                </Link>
                            </li>
                        ) : user?.role === "recruiter" ? (
                            <>
                                <li>
                                    <Link to="/admin/companies" className="nav-link text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors">
                                        Companies
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/admin/jobs" className="nav-link text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors">
                                        Jobs
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/admin/analytics" className="nav-link flex items-center gap-1 text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors">
                                        <BarChart3 className="w-4 h-4" /> Analytics
                                    </Link>
                                </li>
                            </>
                        ) : (
                            <>
                                <li>
                                    <Link to="/" className="nav-link text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors">
                                        Home
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/jobs" className="nav-link text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors">
                                        Jobs
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/browse" className="nav-link text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors">
                                        Browse
                                    </Link>
                                </li>
                                {user && (
                                    <li>
                                        <Link to="/saved-jobs" className="nav-link flex items-center gap-1 text-foreground/80 hover:text-[#087970] dark:hover:text-teal-400 transition-colors">
                                            <Bookmark className="w-4 h-4" /> Saved
                                        </Link>
                                    </li>
                                )}
                            </>
                        )}
                    </ul>

                    {mounted && (
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={toggleTheme}
                            className="w-9 h-9 flex items-center justify-center rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 hover:bg-teal-200 dark:hover:bg-teal-800/50 transition-colors"
                            aria-label="Toggle theme"
                        >
                            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </motion.button>
                    )}

                    {user && (
                        <Popover>
                            <PopoverTrigger asChild>
                                <button
                                    aria-label="Notifications"
                                    className="relative w-9 h-9 flex items-center justify-center rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 hover:bg-teal-200 transition-colors"
                                >
                                    <Bell className="w-4 h-4" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                                            {unreadCount > 9 ? "9+" : unreadCount}
                                        </span>
                                    )}
                                </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80 p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-semibold text-sm">Notifications</span>
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={markAllRead}
                                            className="text-xs text-teal-700 hover:underline"
                                        >
                                            Mark all read
                                        </button>
                                    )}
                                </div>
                                <div className="max-h-64 overflow-y-auto space-y-2">
                                    {notifications.length === 0 ? (
                                        <p className="text-xs text-muted-foreground py-4 text-center">
                                            No notifications yet
                                        </p>
                                    ) : (
                                        notifications.map((n) => (
                                            <div
                                                key={n.id}
                                                onClick={() => !n.isRead && markRead(n.id)}
                                                className={`p-2.5 rounded-lg text-xs cursor-pointer transition-colors ${
                                                    n.isRead
                                                        ? "bg-muted/40 text-muted-foreground"
                                                        : "bg-teal-50 dark:bg-teal-950/40 text-foreground border border-teal-200 dark:border-teal-800"
                                                }`}
                                            >
                                                <div className="font-semibold">{n.title}</div>
                                                <div className="mt-0.5">{n.message}</div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}

                    {!user ? (
                        <div className="flex items-center gap-2">
                            <Link to="/login">
                                <Button variant="outline" className="px-2 sm:px-4 border-teal-200 dark:border-teal-800 hover:border-teal-500 transition-all">
                                    Login
                                </Button>
                            </Link>
                            <Link to="/signup">
                                <Button className="px-2 sm:px-4 brand-gradient text-white hover:opacity-90 shadow-lg shadow-teal-900/10 transition-all">
                                    Sign Up
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <Popover>
                            <PopoverTrigger asChild>
                                <motion.div whileHover={{ scale: 1.05 }} className="cursor-pointer">
                                    <Avatar className="ring-2 ring-teal-400 ring-offset-2 ring-offset-background">
                                        <AvatarImage src={user?.profile?.profilePhoto} alt={user?.fullname} />
                                        <AvatarFallback>{user?.fullname?.[0]?.toUpperCase() || "U"}</AvatarFallback>
                                    </Avatar>
                                </motion.div>
                            </PopoverTrigger>
                            <PopoverContent className="w-72 p-0 overflow-hidden border border-teal-100 dark:border-teal-900 shadow-xl shadow-teal-500/10">
                                <div className="p-1">
                                    <div className="flex gap-3 p-4 bg-secondary rounded-lg">
                                        <Avatar className="ring-2 ring-teal-400">
                                            <AvatarImage src={user?.profile?.profilePhoto} alt={user?.fullname} />
                                            <AvatarFallback>{user?.fullname?.[0]?.toUpperCase() || "U"}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h4 className="font-semibold text-sm">{user?.fullname}</h4>
                                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                                {user?.profile?.bio || user?.role}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col mt-1 gap-1">
                                        {user.role === "student" && (
                                            <Link
                                                to="/profile"
                                                className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-teal-50 dark:hover:bg-teal-900/30 text-sm font-medium"
                                            >
                                                <User2 className="w-4 h-4 text-teal-700" />
                                                View Profile
                                            </Link>
                                        )}
                                        <div
                                            onClick={logoutHandler}
                                            className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer transition-colors text-red-600"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            <span className="text-sm font-medium">Logout</span>
                                        </div>
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>
            </div>
        </motion.nav>
    );
};

export default Navbar;
