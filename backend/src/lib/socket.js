import { Server } from "socket.io";
import http from "http";
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const app = express();
const server = http.createServer(app);
const isProd = process.env.NODE_ENV === "production";

const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || (isProd ? true : "http://localhost:5173"),
        credentials: true,
    },
});

// Map of userId -> Set of socketIds (supports multiple tabs per user)
const userSocketMap = new Map();

export function getReceiverSocketIds(userId) {
    const sockets = userSocketMap.get(String(userId));
    return sockets ? Array.from(sockets) : [];
}

export function getReceiverSocketId(userId) {
    const sockets = getReceiverSocketIds(userId);
    return sockets[0];
}

io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;

    if (userId && userId !== "undefined") {
        const key = String(userId);
        if (!userSocketMap.has(key)) {
            userSocketMap.set(key, new Set());
        }
        userSocketMap.get(key).add(socket.id);
    }

    io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));

    socket.on("typing", ({ receiverId }) => {
        if (!userId || !receiverId) return;
        const receiverSocketIds = getReceiverSocketIds(receiverId);
        receiverSocketIds.forEach((socketId) => {
            io.to(socketId).emit("typing", { senderId: String(userId) });
        });
    });

    socket.on("stopTyping", ({ receiverId }) => {
        if (!userId || !receiverId) return;
        const receiverSocketIds = getReceiverSocketIds(receiverId);
        receiverSocketIds.forEach((socketId) => {
            io.to(socketId).emit("stopTyping", { senderId: String(userId) });
        });
    });

    socket.on("disconnect", () => {
        if (userId && userId !== "undefined") {
            const key = String(userId);
            const sockets = userSocketMap.get(key);
            if (sockets) {
                sockets.delete(socket.id);
                if (sockets.size === 0) {
                    userSocketMap.delete(key);
                }
            }
        }
        io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));
    });
});

export { io, app, server };
