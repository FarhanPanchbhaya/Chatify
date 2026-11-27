import { useEffect, useState } from "react";
import { Camera, Mail, User, FileText, Loader2, Check } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/useAuthStore";
import Avatar from "../components/Avatar";

const ProfilePage = () => {
    const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
    const [selectedImg, setSelectedImg] = useState(null);
    const [fullName, setFullName] = useState(authUser?.fullName || "");
    const [bio, setBio] = useState(authUser?.bio || "");

    useEffect(() => {
        setFullName(authUser?.fullName || "");
        setBio(authUser?.bio || "");
    }, [authUser]);

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please choose an image file");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Profile photo must be under 5MB");
            return;
        }

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const base64Image = reader.result;
            setSelectedImg(base64Image);
            const ok = await updateProfile({ profilePic: base64Image });
            if (!ok) setSelectedImg(null);
        };
    };

    const hasTextChanges =
        fullName.trim() !== (authUser?.fullName || "") ||
        bio.trim() !== (authUser?.bio || "");

    const handleSaveDetails = async (e) => {
        e.preventDefault();
        if (!fullName.trim()) {
            toast.error("Full name cannot be empty");
            return;
        }
        await updateProfile({ fullName: fullName.trim(), bio: bio.trim() });
    };

    return (
        <div className="min-h-screen pt-20 pb-10 px-4 bg-base-200/50">
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-base-100 rounded-2xl border border-base-300 shadow-sm p-6 sm:p-8 space-y-8">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold">Profile</h1>
                        <p className="mt-1 text-sm text-base-content/60">
                            Manage your profile photo, display name, and bio
                        </p>
                    </div>

                    {/* Avatar upload section */}
                    <div className="flex flex-col items-center gap-3">
                        <div className="relative">
                            <Avatar
                                user={authUser}
                                src={selectedImg || authUser?.profilePicture}
                                size="xl"
                                showRing
                            />
                            <label
                                htmlFor="avatar-upload"
                                className={`absolute bottom-1 right-1 bg-primary text-primary-content hover:scale-105 p-2.5 rounded-full cursor-pointer transition-all shadow-md ${
                                    isUpdatingProfile ? "animate-pulse pointer-events-none" : ""
                                }`}
                            >
                                <Camera className="size-5" />
                                <input
                                    type="file"
                                    id="avatar-upload"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    disabled={isUpdatingProfile}
                                />
                            </label>
                        </div>
                        <p className="text-xs text-base-content/55">
                            {isUpdatingProfile
                                ? "Uploading photo..."
                                : "Click the camera icon to update your photo"}
                        </p>
                    </div>

                    {/* Editable Profile Details */}
                    <form onSubmit={handleSaveDetails} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-sm text-base-content/70 flex items-center gap-2 font-medium">
                                <User className="size-4" />
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="input input-bordered w-full"
                                placeholder="Your name"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-sm text-base-content/70 flex items-center gap-2 font-medium">
                                    <FileText className="size-4" />
                                    Bio
                                </label>
                                <span className="text-xs text-base-content/45">
                                    {bio.length}/160
                                </span>
                            </div>
                            <textarea
                                value={bio}
                                onChange={(e) => setBio(e.target.value.slice(0, 160))}
                                rows={3}
                                className="textarea textarea-bordered w-full resize-none"
                                placeholder="Write a short bio so friends know what you're up to..."
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm text-base-content/70 flex items-center gap-2 font-medium">
                                <Mail className="size-4" />
                                Email Address
                            </label>
                            <div className="px-4 py-2.5 bg-base-200 rounded-lg border border-base-300 text-sm text-base-content/75">
                                {authUser?.email}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={!hasTextChanges || isUpdatingProfile}
                            className="btn btn-primary w-full gap-2"
                        >
                            {isUpdatingProfile ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Check className="size-4" />
                                    Save Changes
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Account Information */}
                <div className="bg-base-100 rounded-2xl border border-base-300 shadow-sm p-6">
                    <h2 className="text-base font-semibold mb-4">Account Information</h2>
                    <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between py-2 border-b border-base-300">
                            <span className="text-base-content/70">Member Since</span>
                            <span className="font-medium">
                                {authUser?.createdAt
                                    ? new Date(authUser.createdAt).toLocaleDateString("en-US", {
                                          year: "numeric",
                                          month: "long",
                                          day: "numeric",
                                      })
                                    : "—"}
                            </span>
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <span className="text-base-content/70">Account Status</span>
                            <span className="text-emerald-500 font-medium">Active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
