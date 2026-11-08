import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import { toast } from "react-hot-toast";

export const useAuthStore = create((set) => ({
	authUser: null,
	isSigningUp: false,
	isLoggingIn: false,
	isUpdatingProfile: false,
	isCheckingAuth: true,

	checkAuth: async () => {
		try {
			const res = await axiosInstance.get("/auth/check");
			set({ authUser: res.data });
		} catch (error) {
			set({ authUser: null });
			console.log("Error in useAuthStore/checkAuth: ", error);
		} finally {
			set({ isCheckingAuth: false });
		}
	},

	signup: async (data) => {
		set({ isSigningUp: true });
		try {
			const res = await axiosInstance.post("/auth/signup", data);
			set({ authUser: res.data });
			toast.success("Successfully created account!");
		} catch (error) {
			toast.error("Failed to signup:" + error.response.data.message);
			console.log("Error in useAuthStore/signup: ", error);
		} finally {
			set({ isSigningUp: false });
		}
	},

	login: async (data) => {
		set({ isLoggingIn: true });
		try {
            const res = await axiosInstance.post("/auth/login", data);
            set({ authUser: res.data });
            toast.success("Successfully logged in!");
		} catch (error) {
            toast.error("Failed to login: " + error.response.data.message);
            console.log("Error in useAuthStore/login: ", error);
        } finally {
            set({ isLoggingIn: false });
        }
	},

	logout: async () => {
		try {
			await axiosInstance.post("/auth/logout");
			set({ authUser: null });
			toast.success("Successfully logged out!");
		} catch (error) {
			toast.error("Failed to logout:" + error.response.data.message);
			console.log("Error in useAuthStore/logout: ", error);
		}
	},
}));

export default useAuthStore;
