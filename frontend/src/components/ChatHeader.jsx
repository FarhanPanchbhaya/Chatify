import { ArrowLeft, X } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import Avatar from "./Avatar";

const ChatHeader = () => {
    const { selectedUser, setSelectedUser, typingUsers } = useChatStore();
    const { onlineUsers } = useAuthStore();

    if (!selectedUser) return null;

    const isOnline = onlineUsers.includes(selectedUser._id);
    const isTyping = Boolean(typingUsers[selectedUser._id]);

    return (
        <div className="px-4 py-3 border-b border-base-300 bg-base-100 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
                {/* Mobile back button */}
                <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="btn btn-ghost btn-sm btn-circle md:hidden"
                    aria-label="Back to conversations"
                >
                    <ArrowLeft className="size-5" />
                </button>

                <Avatar user={selectedUser} size="sm" isOnline={isOnline} showRing={isOnline} />

                <div className="min-w-0">
                    <h3 className="font-semibold text-sm sm:text-base truncate">
                        {selectedUser.fullName}
                    </h3>
                    <p className="text-xs truncate">
                        {isTyping ? (
                            <span className="text-primary font-medium">Typing...</span>
                        ) : isOnline ? (
                            <span className="text-emerald-500 font-medium">Active now</span>
                        ) : selectedUser.bio ? (
                            <span className="text-base-content/55">{selectedUser.bio}</span>
                        ) : (
                            <span className="text-base-content/50">Offline</span>
                        )}
                    </p>
                </div>
            </div>

            <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="btn btn-ghost btn-sm btn-circle hidden md:inline-flex"
                aria-label="Close chat"
            >
                <X className="size-5" />
            </button>
        </div>
    );
};

export default ChatHeader;
