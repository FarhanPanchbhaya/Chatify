import {
    MessageCircle,
    Heart,
    Image,
    Smile,
    Send,
    Palette,
    Users,
    Zap,
    ShieldCheck,
} from "lucide-react";

const TILES = [
    {
        icon: MessageCircle,
        label: "Chats",
        bg: "bg-gradient-to-br from-violet-500/15 to-purple-500/15 border-violet-500/25",
        iconColor: "text-violet-500",
    },
    {
        icon: Heart,
        label: "Reactions",
        bg: "bg-gradient-to-br from-rose-500/15 to-pink-500/15 border-rose-500/25",
        iconColor: "text-rose-500 fill-rose-500/25",
    },
    {
        icon: Image,
        label: "Photos",
        bg: "bg-gradient-to-br from-amber-500/15 to-orange-500/15 border-amber-500/25",
        iconColor: "text-amber-500",
    },
    {
        icon: Smile,
        label: "Emojis",
        bg: "bg-gradient-to-br from-sky-500/15 to-cyan-500/15 border-sky-500/25",
        iconColor: "text-sky-500",
    },
    {
        icon: Send,
        label: "Chatify",
        hero: true,
    },
    {
        icon: Palette,
        label: "Themes",
        bg: "bg-gradient-to-br from-fuchsia-500/15 to-pink-500/15 border-fuchsia-500/25",
        iconColor: "text-fuchsia-500",
    },
    {
        icon: Users,
        label: "Active Now",
        bg: "bg-gradient-to-br from-emerald-500/15 to-teal-500/15 border-emerald-500/25",
        iconColor: "text-emerald-500",
        onlineDot: true,
    },
    {
        icon: Zap,
        label: "Instant",
        bg: "bg-gradient-to-br from-yellow-500/15 to-amber-500/15 border-yellow-500/25",
        iconColor: "text-amber-500",
    },
    {
        icon: ShieldCheck,
        label: "Private",
        bg: "bg-gradient-to-br from-blue-500/15 to-indigo-500/15 border-blue-500/25",
        iconColor: "text-blue-500",
    },
];

const AuthImagePattern = ({ title, subtitle }) => {
    return (
        <div className="hidden lg:flex items-center justify-center bg-base-200/70 p-12 border-l border-base-300/60">
            <div className="max-w-md w-full text-center">
                <div className="grid grid-cols-3 gap-3.5 mb-8">
                    {TILES.map((tile) => {
                        const Icon = tile.icon;

                        if (tile.hero) {
                            return (
                                <div
                                    key={tile.label}
                                    className="relative aspect-square rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/20 flex flex-col items-center justify-center gap-1.5 hover:scale-105 transition-transform duration-300 select-none"
                                >
                                    <Icon className="size-8 -translate-x-0.5 translate-y-0.5" />
                                    <span className="text-xs font-semibold tracking-wide">
                                        {tile.label}
                                    </span>
                                </div>
                            );
                        }

                        return (
                            <div
                                key={tile.label}
                                className={`relative aspect-square rounded-2xl border ${tile.bg} bg-base-100/60 backdrop-blur-sm flex flex-col items-center justify-center gap-2 hover:-translate-y-1 hover:shadow-md transition-all duration-300 select-none`}
                            >
                                <div className="relative">
                                    <Icon className={`size-7 ${tile.iconColor}`} />
                                    {tile.onlineDot && (
                                        <span className="absolute -top-0.5 -right-1 size-2.5 rounded-full bg-emerald-500 ring-2 ring-base-100 animate-pulse" />
                                    )}
                                </div>
                                <span className="text-[11px] font-medium text-base-content/70">
                                    {tile.label}
                                </span>
                            </div>
                        );
                    })}
                </div>

                <h2 className="text-2xl font-bold mb-3">{title}</h2>
                <p className="text-base-content/60 text-sm leading-relaxed">{subtitle}</p>
            </div>
        </div>
    );
};

export default AuthImagePattern;
