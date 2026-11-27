import { useEffect, useRef, useState } from "react";
import { Image, Send, Smile, X, Heart, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useChatStore } from "../store/useChatStore";
import { QUICK_EMOJIS } from "../constants";

const MessageInput = () => {
    const [text, setText] = useState("");
    const [imagePreview, setImagePreview] = useState(null);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const fileInputRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const isTypingRef = useRef(false);

    const { sendMessage, isSendingMessage, emitTyping, emitStopTyping, selectedUser } =
        useChatStore();

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            if (isTypingRef.current) {
                emitStopTyping();
                isTypingRef.current = false;
            }
        };
    }, [selectedUser?._id, emitStopTyping]);

    const handleTextChange = (e) => {
        const value = e.target.value;
        setText(value);

        if (value.trim()) {
            if (!isTypingRef.current) {
                isTypingRef.current = true;
                emitTyping();
            }
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                isTypingRef.current = false;
                emitStopTyping();
            }, 1500);
        } else if (isTypingRef.current) {
            isTypingRef.current = false;
            emitStopTyping();
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image file");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be smaller than 5MB");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const removeImage = () => {
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const stopTypingImmediately = () => {
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        if (isTypingRef.current) {
            isTypingRef.current = false;
            emitStopTyping();
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!text.trim() && !imagePreview) return;

        stopTypingImmediately();
        setShowEmojiPicker(false);

        const payload = {
            text: text.trim(),
            image: imagePreview,
        };

        setText("");
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";

        await sendMessage(payload);
    };

    const handleQuickHeart = async () => {
        if (isSendingMessage) return;
        stopTypingImmediately();
        setShowEmojiPicker(false);
        await sendMessage({ text: "❤️" });
    };

    const addEmoji = (emoji) => {
        setText((prev) => prev + emoji);
    };

    const hasContent = Boolean(text.trim() || imagePreview);

    return (
        <div className="p-3 sm:p-4 border-t border-base-300 bg-base-100 relative">
            {/* Image preview */}
            {imagePreview && (
                <div className="mb-3 flex items-center gap-2">
                    <div className="relative">
                        <img
                            src={imagePreview}
                            alt="Attachment preview"
                            className="size-20 object-cover rounded-xl border border-base-300 shadow-sm"
                        />
                        <button
                            onClick={removeImage}
                            className="absolute -top-2 -right-2 size-6 rounded-full bg-base-300 hover:bg-error hover:text-error-content flex items-center justify-center transition-colors shadow"
                            type="button"
                            aria-label="Remove image"
                        >
                            <X className="size-3.5" />
                        </button>
                    </div>
                </div>
            )}

            {/* Quick Emoji Picker */}
            {showEmojiPicker && (
                <div className="absolute bottom-20 left-4 z-20 bg-base-100 border border-base-300 rounded-2xl shadow-xl p-2.5 grid grid-cols-8 gap-1">
                    {QUICK_EMOJIS.map((emoji) => (
                        <button
                            key={emoji}
                            type="button"
                            onClick={() => addEmoji(emoji)}
                            className="size-9 rounded-lg hover:bg-base-200 flex items-center justify-center text-lg transition-transform hover:scale-110"
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
            )}

            <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 bg-base-200/70 border border-base-300 rounded-full px-3 py-1.5 focus-within:border-primary/60 transition-colors"
            >
                <button
                    type="button"
                    onClick={() => setShowEmojiPicker((v) => !v)}
                    className={`btn btn-ghost btn-circle btn-sm ${
                        showEmojiPicker ? "text-primary" : "text-base-content/60"
                    }`}
                    aria-label="Toggle emoji picker"
                >
                    <Smile className="size-5" />
                </button>

                <input
                    type="text"
                    className="flex-1 bg-transparent border-none outline-none text-sm py-1.5 placeholder:text-base-content/45"
                    placeholder="Message..."
                    value={text}
                    onChange={handleTextChange}
                    onFocus={() => setShowEmojiPicker(false)}
                />

                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                />

                <button
                    type="button"
                    className={`btn btn-ghost btn-circle btn-sm ${
                        imagePreview ? "text-emerald-500" : "text-base-content/60"
                    }`}
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Attach photo"
                >
                    <Image className="size-5" />
                </button>

                {hasContent ? (
                    <button
                        type="submit"
                        className="btn btn-primary btn-circle btn-sm"
                        disabled={isSendingMessage}
                        aria-label="Send message"
                    >
                        {isSendingMessage ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <Send className="size-4" />
                        )}
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleQuickHeart}
                        disabled={isSendingMessage}
                        className="btn btn-ghost btn-circle btn-sm text-rose-500 hover:bg-rose-500/10"
                        title="Send heart"
                        aria-label="Send heart"
                    >
                        <Heart className="size-5 fill-rose-500" />
                    </button>
                )}
            </form>
        </div>
    );
};

export default MessageInput;
