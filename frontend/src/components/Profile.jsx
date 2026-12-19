import { useState } from "react";
import Navbar from "./shared/Navbar";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Contact, Mail, Pen } from "lucide-react";
import { Badge } from "./ui/badge";
import { Label } from "./ui/label";
import AppliedJobTable from "./AppliedJobTable";
import UpdateProfileDialog from "./UpdateProfileDialog";
import { useAuth } from "@/context/AuthContext";
import useGetAppliedJobs from "@/hooks/useGetAppliedJobs";
import { API_BASE_URL } from "@/utils/constant";

const Profile = () => {
    const { appliedJobs, loading } = useGetAppliedJobs();
    const [open, setOpen] = useState(false);
    const { user } = useAuth();

    const hasResume = Boolean(user?.profile?.resume);
    const resumeHref = hasResume ? `${API_BASE_URL.replace(/\/api\/v1$/, "")}${user.profile.resume}` : "#";

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-4xl mx-auto bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl my-5 p-8">
                <div className="flex justify-between">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={user?.profile?.profilePhoto} alt={user?.fullname} />
                            <AvatarFallback>{user?.fullname?.[0]?.toUpperCase() || "U"}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h1 className="font-medium text-xl">{user?.fullname}</h1>
                            <p className="text-muted-foreground text-sm">{user?.profile?.bio || "No bio added yet."}</p>
                        </div>
                    </div>
                    <Button onClick={() => setOpen(true)} variant="outline" aria-label="Edit profile">
                        <Pen className="w-4 h-4" />
                    </Button>
                </div>

                <div className="my-5">
                    <div className="flex items-center gap-3 my-2 text-sm">
                        <Mail className="w-4 h-4 text-teal-500" />
                        <span>{user?.email}</span>
                    </div>
                    <div className="flex items-center gap-3 my-2 text-sm">
                        <Contact className="w-4 h-4 text-teal-500" />
                        <span>{user?.phoneNumber}</span>
                    </div>
                </div>

                <div className="my-5">
                    <h2 className="font-semibold mb-2">Skills</h2>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {user?.profile?.skills?.length > 0 ? (
                            user.profile.skills.map((item, index) => <Badge key={index}>{item}</Badge>)
                        ) : (
                            <span className="text-sm text-muted-foreground">NA</span>
                        )}
                    </div>
                </div>

                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label className="text-md font-bold">Resume (Private PDF)</Label>
                    {hasResume ? (
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={resumeHref}
                            className="text-blue-500 w-full hover:underline cursor-pointer text-sm"
                        >
                            {user?.profile?.resumeOriginalName || "Download Resume"}
                        </a>
                    ) : (
                        <span className="text-sm text-muted-foreground">NA</span>
                    )}
                </div>
            </div>

            <div className="max-w-4xl mx-auto bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-8 mb-10">
                <h2 className="font-bold text-lg mb-4">Applied Jobs &amp; Status History</h2>
                <AppliedJobTable appliedJobs={appliedJobs} loading={loading} />
            </div>

            <UpdateProfileDialog open={open} setOpen={setOpen} />
        </div>
    );
};

export default Profile;
