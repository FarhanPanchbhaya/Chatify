import { useState } from "react";
import { Search, MessageCircle, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import Avatar from "./Avatar";
import { formatRelativeTime } from "../lib/utils";

const Sidebar = () => {
    const { users, selectedUser, setSelectedUser, isUsersLoading, typingUsers } = useChatStore();
    const { authUser, onlineUsers } = useAuthStore();
    const [showOnlineOnly, setShowOnlineOnly] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const onlineContacts = users.filter((u) => onlineUsers.includes(u._id));

    const filteredUsers = users.filter((user) => {
        const matchesOnline = showOnlineOnly ? onlineUsers.includes(user._id) : true;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
            !q ||
            user.fullName.toLowerCase().includes(q) ||
            user.email.toLowerCase().includes(q);
        return matchesOnline && matchesSearch;
    });

    if (isUsersLoading) return <SidebarSkeleton />;

    const renderLastMessagePreview = (user) => {
        if (typingUsers[user._id]) {
            return <span className="text-primary font-medium">typing...</span>;
        }
        if (!user.lastMessage) {
            return <span className="text-base-content/45">Tap to start chatting</span>;
        }
        const isMine = String(user.lastMessage.senderID) === String(authUser?._id);
        const prefix = isMine ? "You: " : "";
        if (user.lastMessage.text) {
            return `${prefix}${user.lastMessage.text}`;
        }
        if (user.lastMessage.image) {
            return `${prefix}📷 Sent a photo`;
        }
        return "New message";
    };

    return (
        <aside className="h-full w-full md:w-80 lg:w-96 border-r border-base-300 flex flex-col bg-base-100">
            {/* Header + Search */}
            <div className="border-b border-base-300 w-full p-4 space-y-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <MessageCircle className="size-5 text-primary" />
                        <span className="font-bold text-base">Messages</span>
                    </div>

                    <label className="cursor-pointer flex items-center gap-2 text-xs text-base-content/70">
                        <input
                            type="checkbox"
                            checked={showOnlineOnly}
                            onChange={(e) => setShowOnlineOnly(e.target.checked)}
                            className="checkbox checkbox-xs checkbox-primary"
                        />
                        <span>Online ({onlineContacts.length})</span>
                    </label>
                </div>

                {/* Search Input */}
                <div className="relative">
                    <Search className="size-4 text-base-content/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search conversations..."
                        className="input input-sm input-bordered w-full pl-9 pr-8 rounded-full bg-base-200/70 focus:bg-base-100"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                            aria-label="Clear search"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Active Now Strip (Instagram DM style) */}
            {onlineContacts.length > 0 && !searchQuery && (
                <div className="border-b border-base-300 px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-base-content/50 mb-2">
                        Active Now
                    </p>
                    <div className="flex items-center gap-3 overflow-x-auto pb-1">
                        {onlineContacts.map((user) => (
                            <button
                                key={user._id}
                                type="button"
                                onClick={() => setSelectedUser(user)}
                                className="flex flex-col items-center gap-1 shrink-0 w-14 group"
                            >
                                <Avatar
                                    user={user}
                                    size="md"
                                    isOnline
                                    showRing
                                    className="group-hover:scale-105 transition-transform"
                                />
                                <span className="text-xs truncate w-full text-center text-base-content/80">
                                    {user.fullName.split(" ")[0]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Conversation List */}
            <div className="overflow-y-auto flex-1 py-1">
                {filteredUsers.map((user) => {
                    const isSelected = selectedUser?._id === user._id;
                    const isOnline = onlineUsers.includes(user._id);
                    const hasUnread = (user.unreadCount || 0) > 0;

                    return (
                        <button
                            key={user._id}
                            type="button"
                            onClick={() => setSelectedUser(user)}
                            className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-base-200/80 transition-colors text-left ${
                                isSelected ? "bg-base-200 border-r-2 border-primary" : ""
                            }`}
                        >
                            <Avatar user={user} size="md" isOnline={isOnline} />

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <span
                                        className={`truncate text-sm ${
                                            hasUnread ? "font-bold text-base-content" : "font-medium"
                                        }`}
                                    >
                                        {user.fullName}
                                    </span>
                                    {user.lastMessage?.createdAt && (
                                        <span className="text-[11px] text-base-content/50 shrink-0">
                                            {formatRelativeTime(user.lastMessage.createdAt)}
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                    <p
                                        className={`text-xs truncate ${
                                            hasUnread
                                                ? "font-semibold text-base-content"
                                                : "text-base-content/60"
                                        }`}
                                    >
                                        {renderLastMessagePreview(user)}
                                    </p>

                                    {hasUnread && (
                                        <span className="badge badge-primary badge-xs min-w-[1.25rem] h-5 text-[10px] font-bold shrink-0">
                                            {user.unreadCount > 99 ? "99+" : user.unreadCount}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </button>
                    );
                })}

                {filteredUsers.length === 0 && (
                    <div className="text-center text-base-content/50 py-10 px-4 text-sm">
                        {searchQuery
                            ? "No matching conversations found"
                            : showOnlineOnly
                              ? "No friends are online right now"
                              : "No other users yet — invite a friend to sign up!"}
                    </div>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
