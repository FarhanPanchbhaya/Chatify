import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
    messages: [],
    users: [],
    selectedUser: null,
    isUsersLoading: false,
    isMessagesLoading: false,
    isSendingMessage: false,
    typingUsers: {},

    getUsers: async () => {
        set({ isUsersLoading: true });
        try {
            const res = await axiosInstance.get("/messages/users");
            set({ users: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load conversations");
        } finally {
            set({ isUsersLoading: false });
        }
    },

    getMessages: async (userId) => {
        set({ isMessagesLoading: true });
        try {
            const res = await axiosInstance.get(`/messages/${userId}`);
            set((state) => ({
                messages: res.data,
                users: state.users.map((u) =>
                    u._id === userId ? { ...u, unreadCount: 0 } : u
                ),
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load messages");
        } finally {
            set({ isMessagesLoading: false });
        }
    },

    sendMessage: async (messageData) => {
        const { selectedUser } = get();
        if (!selectedUser) return;

        set({ isSendingMessage: true });
        try {
            const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
            const newMessage = res.data;

            set((state) => {
                const updatedUsers = state.users.map((u) =>
                    u._id === selectedUser._id ? { ...u, lastMessage: newMessage } : u
                );
                updatedUsers.sort((a, b) => {
                    const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
                    const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
                    return timeB - timeA;
                });

                return {
                    messages: [...state.messages, newMessage],
                    users: updatedUsers,
                };
            });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send message");
        } finally {
            set({ isSendingMessage: false });
        }
    },

    reactToMessage: async (messageId, emoji) => {
        try {
            const res = await axiosInstance.post(`/messages/react/${messageId}`, { emoji });
            const updatedMessage = res.data;
            set((state) => ({
                messages: state.messages.map((msg) =>
                    msg._id === messageId ? { ...msg, reactions: updatedMessage.reactions } : msg
                ),
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update reaction");
        }
    },

    emitTyping: () => {
        const { selectedUser } = get();
        const socket = useAuthStore.getState().socket;
        if (socket && selectedUser) {
            socket.emit("typing", { receiverId: selectedUser._id });
        }
    },

    emitStopTyping: () => {
        const { selectedUser } = get();
        const socket = useAuthStore.getState().socket;
        if (socket && selectedUser) {
            socket.emit("stopTyping", { receiverId: selectedUser._id });
        }
    },

    subscribeToMessages: () => {
        const socket = useAuthStore.getState().socket;
        if (!socket) return;

        socket.off("newMessage");
        socket.off("typing");
        socket.off("stopTyping");
        socket.off("messagesSeen");
        socket.off("messageReaction");

        socket.on("newMessage", (newMessage) => {
            const { selectedUser, users } = get();
            const isFromSelectedUser =
                selectedUser && String(newMessage.senderID) === String(selectedUser._id);
            const senderExists = users.some(
                (u) => String(u._id) === String(newMessage.senderID)
            );

            set((state) => {
                const updatedUsers = state.users.map((u) => {
                    if (String(u._id) === String(newMessage.senderID)) {
                        return {
                            ...u,
                            lastMessage: newMessage,
                            unreadCount: isFromSelectedUser ? 0 : (u.unreadCount || 0) + 1,
                        };
                    }
                    return u;
                });

                updatedUsers.sort((a, b) => {
                    const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
                    const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
                    return timeB - timeA;
                });

                const nextTyping = { ...state.typingUsers };
                delete nextTyping[String(newMessage.senderID)];

                return {
                    messages: isFromSelectedUser
                        ? [...state.messages, newMessage]
                        : state.messages,
                    users: updatedUsers,
                    typingUsers: nextTyping,
                };
            });

            if (!senderExists) {
                get().getUsers();
            }

            if (isFromSelectedUser) {
                axiosInstance.put(`/messages/seen/${newMessage.senderID}`).catch(() => {});
            }
        });

        socket.on("typing", ({ senderId }) => {
            set((state) => ({
                typingUsers: { ...state.typingUsers, [String(senderId)]: true },
            }));
        });

        socket.on("stopTyping", ({ senderId }) => {
            set((state) => {
                const next = { ...state.typingUsers };
                delete next[String(senderId)];
                return { typingUsers: next };
            });
        });

        socket.on("messagesSeen", ({ byUserId }) => {
            const { selectedUser } = get();
            if (!selectedUser || String(selectedUser._id) !== String(byUserId)) return;

            set((state) => ({
                messages: state.messages.map((msg) =>
                    String(msg.receiverID) === String(byUserId) ? { ...msg, seen: true } : msg
                ),
            }));
        });

        socket.on("messageReaction", ({ messageId, reactions }) => {
            set((state) => ({
                messages: state.messages.map((msg) =>
                    String(msg._id) === String(messageId) ? { ...msg, reactions } : msg
                ),
            }));
        });
    },

    unsubscribeFromMessages: () => {
        const socket = useAuthStore.getState().socket;
        if (!socket) return;
        socket.off("newMessage");
        socket.off("typing");
        socket.off("stopTyping");
        socket.off("messagesSeen");
        socket.off("messageReaction");
    },

    setSelectedUser: (selectedUser) => set({ selectedUser }),
    resetChat: () => set({ messages: [], users: [], selectedUser: null, typingUsers: {} }),
}));
