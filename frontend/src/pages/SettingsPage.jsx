import { Send, Palette } from "lucide-react";
import { THEMES } from "../constants";
import { useThemeStore } from "../store/useThemeStore";

const PREVIEW_MESSAGES = [
    { id: 1, content: "Hey! Have you tried the new Chatify update?", isSent: false, time: "12:00 PM" },
    {
        id: 2,
        content: "Yes! Real-time typing, photo sharing, and double-tap reactions feel super smooth 🔥",
        isSent: true,
        time: "12:01 PM",
        reaction: "❤️",
    },
];

const SettingsPage = () => {
    const { theme, setTheme } = useThemeStore();

    return (
        <div className="min-h-screen container mx-auto px-4 pt-20 pb-12 max-w-5xl">
            <div className="space-y-8">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <Palette className="size-5 text-primary" />
                        <h2 className="text-xl font-bold">Theme</h2>
                    </div>
                    <p className="text-sm text-base-content/70">
                        Choose a theme for your chat interface
                    </p>
                </div>

                {/* Theme Selector Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
                    {THEMES.map((t) => (
                        <button
                            key={t}
                            type="button"
                            className={`group flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all border ${
                                theme === t
                                    ? "bg-base-200 border-primary ring-2 ring-primary/30"
                                    : "border-transparent hover:bg-base-200/60"
                            }`}
                            onClick={() => setTheme(t)}
                        >
                            <div
                                className="relative h-8 w-full rounded-lg overflow-hidden shadow-sm"
                                data-theme={t}
                            >
                                <div className="absolute inset-0 grid grid-cols-4 gap-px p-1">
                                    <div className="rounded bg-primary" />
                                    <div className="rounded bg-secondary" />
                                    <div className="rounded bg-accent" />
                                    <div className="rounded bg-neutral" />
                                </div>
                            </div>
                            <span className="text-[11px] font-medium truncate w-full text-center">
                                {t.charAt(0).toUpperCase() + t.slice(1)}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Live Chat Preview */}
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold">Live Preview</h3>
                    <div className="rounded-2xl border border-base-300 overflow-hidden bg-base-200/60 shadow-sm p-4 sm:p-6">
                        <div className="max-w-lg mx-auto bg-base-100 rounded-2xl shadow-md border border-base-300 overflow-hidden">
                            {/* Preview Header */}
                            <div className="px-4 py-3 border-b border-base-300 flex items-center gap-3">
                                <div className="size-9 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                                    JD
                                </div>
                                <div>
                                    <h4 className="font-semibold text-sm">Jane Doe</h4>
                                    <p className="text-xs text-emerald-500 font-medium">Active now</p>
                                </div>
                            </div>

                            {/* Preview Messages */}
                            <div className="p-4 space-y-4 min-h-[200px]">
                                {PREVIEW_MESSAGES.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`flex flex-col ${
                                            message.isSent ? "items-end" : "items-start"
                                        }`}
                                    >
                                        <div
                                            className={`max-w-[82%] rounded-2xl px-3.5 py-2 shadow-sm ${
                                                message.isSent
                                                    ? "bg-primary text-primary-content rounded-br-md"
                                                    : "bg-base-200 text-base-content rounded-bl-md"
                                            }`}
                                        >
                                            <p className="text-sm">{message.content}</p>
                                        </div>
                                        {message.reaction && (
                                            <span className="-mt-2 mr-1 px-1.5 py-0.5 text-xs rounded-full bg-base-100 border border-base-300 shadow-sm">
                                                {message.reaction}
                                            </span>
                                        )}
                                        <span className="text-[10px] text-base-content/50 mt-1 px-1">
                                            {message.time}
                                            {message.isSent ? " · Seen" : ""}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Preview Input */}
                            <div className="p-3 border-t border-base-300">
                                <div className="flex items-center gap-2 bg-base-200/70 border border-base-300 rounded-full px-3.5 py-1.5">
                                    <input
                                        type="text"
                                        className="flex-1 bg-transparent border-none outline-none text-sm"
                                        placeholder="Message..."
                                        value="Looks awesome!"
                                        readOnly
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-circle btn-xs"
                                        aria-label="Send preview"
                                    >
                                        <Send className="size-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
