import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

export const HomePage = () => {
    const { selectedUser, getUsers, subscribeToMessages, unsubscribeFromMessages, resetChat } =
        useChatStore();
    const { socket } = useAuthStore();

    useEffect(() => {
        getUsers();
        return () => resetChat();
    }, [getUsers, resetChat]);

    useEffect(() => {
        if (!socket) return;
        subscribeToMessages();
        return () => unsubscribeFromMessages();
    }, [socket, subscribeToMessages, unsubscribeFromMessages]);

    return (
        <div className="h-screen bg-base-200 pt-20 pb-3 px-2 sm:px-4">
            <div className="bg-base-100 rounded-2xl shadow-lg border border-base-300 w-full max-w-6xl mx-auto h-full overflow-hidden flex">
                {/* Sidebar: hidden on mobile when a chat is open */}
                <div className={`${selectedUser ? "hidden md:flex" : "flex"} w-full md:w-auto h-full`}>
                    <Sidebar />
                </div>

                {/* Main Chat Area: hidden on mobile when no chat is selected */}
                <div className={`${selectedUser ? "flex" : "hidden md:flex"} flex-1 h-full min-w-0`}>
                    {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
                </div>
            </div>
        </div>
    );
};

export default HomePage;
