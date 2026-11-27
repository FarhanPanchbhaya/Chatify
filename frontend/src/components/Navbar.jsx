import { LogOut, MessageSquare, Settings } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import Avatar from "./Avatar";

const Navbar = () => {
    const { logout, authUser } = useAuthStore();
    const location = useLocation();

    return (
        <header className="bg-base-100/80 border-b border-base-300 fixed w-full top-0 z-40 backdrop-blur-lg">
            <div className="container mx-auto px-4 h-16">
                <div className="flex items-center justify-between h-full">
                    <div className="flex items-center gap-8">
                        <Link to="/" className="flex items-center gap-2.5 hover:opacity-85 transition-opacity">
                            <div className="size-9 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 flex items-center justify-center shadow-sm">
                                <MessageSquare className="size-5 text-white" />
                            </div>
                            <h1 className="text-lg font-bold tracking-tight">Chatify</h1>
                        </Link>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            to="/settings"
                            className={`btn btn-sm gap-2 transition-colors ${
                                location.pathname === "/settings" ? "btn-primary" : "btn-ghost"
                            }`}
                        >
                            <Settings className="size-4" />
                            <span className="hidden sm:inline">Settings</span>
                        </Link>

                        {authUser && (
                            <>
                                <Link
                                    to="/profile"
                                    className={`btn btn-sm gap-2 transition-colors ${
                                        location.pathname === "/profile" ? "btn-primary" : "btn-ghost"
                                    }`}
                                >
                                    <Avatar user={authUser} size="xs" />
                                    <span className="hidden sm:inline max-w-[120px] truncate">
                                        {authUser.fullName}
                                    </span>
                                </Link>

                                <button
                                    type="button"
                                    className="btn btn-sm btn-ghost gap-2 text-base-content/80 hover:text-error"
                                    onClick={logout}
                                >
                                    <LogOut className="size-4" />
                                    <span className="hidden sm:inline">Logout</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
