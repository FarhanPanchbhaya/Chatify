import { getInitials } from "../lib/utils";

const SIZE_CLASSES = {
    xs: "size-7 text-xs",
    sm: "size-9 text-xs",
    md: "size-11 text-sm",
    lg: "size-14 text-base",
    xl: "size-32 text-3xl",
};

const DOT_CLASSES = {
    xs: "size-2 ring-1",
    sm: "size-2.5 ring-2",
    md: "size-3 ring-2",
    lg: "size-3.5 ring-2",
    xl: "size-5 ring-2",
};

const GRADIENTS = [
    "from-pink-500 via-rose-500 to-amber-500",
    "from-violet-500 via-purple-500 to-fuchsia-500",
    "from-sky-500 via-indigo-500 to-purple-500",
    "from-emerald-500 via-teal-500 to-cyan-500",
    "from-amber-500 via-orange-500 to-pink-500",
];

function pickGradient(seed = "") {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

const Avatar = ({ user, src, name, size = "md", isOnline = false, showRing = false, className = "" }) => {
    const imgSrc = src ?? user?.profilePicture;
    const displayName = name ?? user?.fullName ?? "";
    const gradient = pickGradient(displayName || user?._id || "chatify");

    const avatarInner = imgSrc ? (
        <img
            src={imgSrc}
            alt={displayName || "Profile"}
            className={`${SIZE_CLASSES[size]} rounded-full object-cover bg-base-300`}
        />
    ) : (
        <div
            className={`${SIZE_CLASSES[size]} rounded-full bg-gradient-to-tr ${gradient} flex items-center justify-center font-semibold text-white select-none`}
        >
            {getInitials(displayName)}
        </div>
    );

    return (
        <div className={`relative inline-flex shrink-0 ${className}`}>
            {showRing ? (
                <div className="p-[2px] rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600">
                    <div className="p-[2px] rounded-full bg-base-100">{avatarInner}</div>
                </div>
            ) : (
                avatarInner
            )}

            {isOnline && (
                <span
                    className={`absolute bottom-0 right-0 ${DOT_CLASSES[size]} rounded-full bg-emerald-500 ring-base-100`}
                    aria-label="Online"
                />
            )}
        </div>
    );
};

export default Avatar;
