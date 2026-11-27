import { Send } from "lucide-react";

const NoChatSelected = () => {
    return (
        <div className="w-full flex flex-1 flex-col items-center justify-center p-10 bg-base-100/50">
            <div className="max-w-sm text-center space-y-4">
                <div className="flex justify-center">
                    <div className="p-[2px] rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 shadow-lg">
                        <div className="size-20 rounded-full bg-base-100 flex items-center justify-center">
                            <Send className="size-9 text-primary -translate-x-0.5 translate-y-0.5" />
                        </div>
                    </div>
                </div>

                <h2 className="text-2xl font-bold tracking-tight">Your Messages</h2>
                <p className="text-base-content/60 text-sm leading-relaxed">
                    Send private photos and real-time messages to a friend. Select a conversation from
                    the sidebar to start chatting.
                </p>
                <p className="text-xs text-base-content/45">
                    Tip: Double-click any message to quick-react with ❤️
                </p>
            </div>
        </div>
    );
};

export default NoChatSelected;
