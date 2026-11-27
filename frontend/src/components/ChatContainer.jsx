import { useEffect, useRef, useState } from "react";
import { SmilePlus, X } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import Avatar from "./Avatar";
import { formatMessageTime } from "../lib/utils";
import { QUICK_REACTIONS } from "../constants";

const ChatContainer = () => {
    const {
        messages,
        getMessages,
        isMessagesLoading,
        selectedUser,
        typingUsers,
        reactToMessage,
    } = useChatStore();
    const { authUser } = useAuthStore();

    const messageEndRef = useRef(null);
    const [activeReactionMsgId, setActiveReactionMsgId] = useState(null);
    const [lightboxImage, setLightboxImage] = useState(null);

    const isOtherTyping = Boolean(selectedUser && typingUsers[selectedUser._id]);

    useEffect(() => {
        if (selectedUser?._id) {
            getMessages(selectedUser._id);
            setActiveReactionMsgId(null);
        }
    }, [selectedUser?._id, getMessages]);

    useEffect(() => {
        if (messageEndRef.current) {
            messageEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOtherTyping]);

    const lastMyMessageId = [...messages]
        .reverse()
        .find((m) => String(m.senderID) === String(authUser?._id))?._id;

    const handleReaction = async (messageId, emoji) => {
        setActiveReactionMsgId(null);
        await reactToMessage(messageId, emoji);
    };

    if (isMessagesLoading) {
        return (
            <div className="flex-1 flex flex-col overflow-hidden">
                <ChatHeader />
                <MessageSkeleton />
                <MessageInput />
            </div>
        );
    }

    return (
        <div
            className="flex-1 flex flex-col overflow-hidden bg-base-100"
            onClick={() => activeReactionMsgId && setActiveReactionMsgId(null)}
        >
            <ChatHeader />

            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center text-center py-12 space-y-3">
                        <Avatar user={selectedUser} size="lg" />
                        <div>
                            <h4 className="font-bold text-base">{selectedUser?.fullName}</h4>
                            {selectedUser?.bio && (
                                <p className="text-xs text-base-content/60 max-w-xs mt-1">
                                    {selectedUser.bio}
                                </p>
                            )}
                            <p className="text-xs text-base-content/45 mt-2">
                                Say hi to start the conversation!
                            </p>
                        </div>
                    </div>
                )}

                {messages.map((message) => {
                    const isMine = String(message.senderID) === String(authUser?._id);
                    const isLastMine = message._id === lastMyMessageId;
                    const isPureHeart = !message.image && message.text === "❤️";
                    const reactions = message.reactions || [];
                    const groupedReactions = reactions.reduce((acc, r) => {
                        const existing = acc.find((item) => item.emoji === r.emoji);
                        const reactedByMe = String(r.userId) === String(authUser?._id);
                        if (existing) {
                            existing.count += 1;
                            if (reactedByMe) existing.reactedByMe = true;
                        } else {
                            acc.push({ emoji: r.emoji, count: 1, reactedByMe });
                        }
                        return acc;
                    }, []);

                    return (
                        <div
                            key={message._id}
                            className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                        >
                            <div
                                className={`group flex items-end gap-2 max-w-[82%] sm:max-w-[70%] ${
                                    isMine ? "flex-row-reverse" : "flex-row"
                                }`}
                            >
                                {!isMine && <Avatar user={selectedUser} size="xs" className="mb-1" />}

                                <div className="relative flex flex-col">
                                    {/* Message bubble */}
                                    <div
                                        onDoubleClick={() => handleReaction(message._id, "❤️")}
                                        title="Double-click to react with ❤️"
                                        className={`select-text cursor-pointer transition-transform active:scale-[0.99] ${
                                            isPureHeart
                                                ? "text-4xl px-1 py-0.5 leading-none"
                                                : `rounded-2xl px-3.5 py-2 shadow-sm ${
                                                      isMine
                                                          ? "bg-primary text-primary-content rounded-br-md"
                                                          : "bg-base-200 text-base-content rounded-bl-md"
                                                  }`
                                        }`}
                                    >
                                        {message.image && (
                                            <img
                                                src={message.image}
                                                alt="Shared photo"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setLightboxImage(message.image);
                                                }}
                                                className="max-w-[240px] sm:max-w-[280px] rounded-xl mb-1.5 cursor-zoom-in hover:opacity-95 transition-opacity"
                                            />
                                        )}
                                        {message.text && (
                                            <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                                                {message.text}
                                            </p>
                                        )}
                                    </div>

                                    {/* Reaction pills */}
                                    {groupedReactions.length > 0 && (
                                        <div
                                            className={`flex flex-wrap gap-1 -mt-2 z-10 ${
                                                isMine ? "justify-end pr-1" : "justify-start pl-1"
                                            }`}
                                        >
                                            {groupedReactions.map((r) => (
                                                <button
                                                    key={r.emoji}
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleReaction(message._id, r.emoji);
                                                    }}
                                                    className={`px-1.5 py-0.5 text-xs rounded-full border shadow-sm hover:scale-110 transition-transform flex items-center gap-0.5 ${
                                                        r.reactedByMe
                                                            ? "bg-primary/15 border-primary/40"
                                                            : "bg-base-100 border-base-300"
                                                    }`}
                                                >
                                                    <span>{r.emoji}</span>
                                                    {r.count > 1 && (
                                                        <span className="text-[10px] font-semibold">
                                                            {r.count}
                                                        </span>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Floating reaction picker */}
                                    {activeReactionMsgId === message._id && (
                                        <div
                                            onClick={(e) => e.stopPropagation()}
                                            className={`absolute -top-11 z-20 flex items-center gap-0.5 bg-base-100 border border-base-300 rounded-full px-2 py-1 shadow-lg ${
                                                isMine ? "right-0" : "left-0"
                                            }`}
                                        >
                                            {QUICK_REACTIONS.map((emoji) => (
                                                <button
                                                    key={emoji}
                                                    type="button"
                                                    onClick={() => handleReaction(message._id, emoji)}
                                                    className="size-7 rounded-full hover:bg-base-200 flex items-center justify-center text-base transition-transform hover:scale-125"
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Hover trigger for reactions */}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveReactionMsgId(
                                            activeReactionMsgId === message._id ? null : message._id
                                        );
                                    }}
                                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity btn btn-ghost btn-xs btn-circle text-base-content/50 mb-1"
                                    aria-label="React to message"
                                >
                                    <SmilePlus className="size-4" />
                                </button>
                            </div>

                            {/* Timestamp + Seen receipt */}
                            <div
                                className={`flex items-center gap-1.5 mt-1 text-[11px] text-base-content/45 ${
                                    isMine ? "pr-1" : "pl-9"
                                }`}
                            >
                                <span>{formatMessageTime(message.createdAt)}</span>
                                {isMine && isLastMine && (
                                    <span>· {message.seen ? "Seen" : "Sent"}</span>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Typing indicator bubble */}
                {isOtherTyping && (
                    <div className="flex items-end gap-2">
                        <Avatar user={selectedUser} size="xs" />
                        <div className="bg-base-200 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
                            <span className="size-2 rounded-full bg-base-content/45 animate-bounce [animation-delay:-0.3s]" />
                            <span className="size-2 rounded-full bg-base-content/45 animate-bounce [animation-delay:-0.15s]" />
                            <span className="size-2 rounded-full bg-base-content/45 animate-bounce" />
                        </div>
                    </div>
                )}

                <div ref={messageEndRef} />
            </div>

            <MessageInput />

            {/* Image Lightbox Modal */}
            {lightboxImage && (
                <div
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setLightboxImage(null)}
                >
                    <button
                        type="button"
                        onClick={() => setLightboxImage(null)}
                        className="btn btn-circle btn-sm absolute top-5 right-5 bg-base-100/20 text-white border-none hover:bg-base-100/30"
                        aria-label="Close image preview"
                    >
                        <X className="size-5" />
                    </button>
                    <img
                        src={lightboxImage}
                        alt="Full size attachment"
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[88vh] max-w-[92vw] rounded-2xl shadow-2xl object-contain"
                    />
                </div>
            )}
        </div>
    );
};

export default ChatContainer;
