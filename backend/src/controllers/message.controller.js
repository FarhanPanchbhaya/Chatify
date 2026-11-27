import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import cloudinary, { isCloudinaryConfigured } from "../lib/cloudinary.js";
import { getReceiverSocketIds, io } from "../lib/socket.js";

export const getUsersForSidebar = async (req, res) => {
    try {
        const loggedInUserID = req.user._id;
        const filteredUsers = await User.find({ _id: { $ne: loggedInUserID } })
            .select("-password")
            .lean();

        const userConversations = await Promise.all(
            filteredUsers.map(async (user) => {
                const [lastMessage, unreadCount] = await Promise.all([
                    Message.findOne({
                        $or: [
                            { senderID: loggedInUserID, receiverID: user._id },
                            { senderID: user._id, receiverID: loggedInUserID },
                        ],
                    })
                        .sort({ createdAt: -1 })
                        .lean(),
                    Message.countDocuments({
                        senderID: user._id,
                        receiverID: loggedInUserID,
                        seen: false,
                    }),
                ]);

                return {
                    ...user,
                    lastMessage: lastMessage || null,
                    unreadCount,
                };
            })
        );

        userConversations.sort((a, b) => {
            const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
            const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
            if (timeA !== timeB) return timeB - timeA;
            return a.fullName.localeCompare(b.fullName);
        });

        res.status(200).json(userConversations);
    } catch (error) {
        console.log("Error in getUsersForSidebar: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { id: userToChatID } = req.params;
        const myID = req.user._id;

        const unseenResult = await Message.updateMany(
            { senderID: userToChatID, receiverID: myID, seen: false },
            { $set: { seen: true } }
        );

        if (unseenResult.modifiedCount > 0) {
            const senderSocketIds = getReceiverSocketIds(userToChatID);
            senderSocketIds.forEach((socketId) => {
                io.to(socketId).emit("messagesSeen", { byUserId: String(myID) });
            });
        }

        const messages = await Message.find({
            $or: [
                { senderID: myID, receiverID: userToChatID },
                { senderID: userToChatID, receiverID: myID },
            ],
        }).sort({ createdAt: 1 });

        res.status(200).json(messages);
    } catch (error) {
        console.log("Error in getMessages controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const { id: receiverID } = req.params;
        const senderID = req.user._id;

        if (!text?.trim() && !image) {
            return res.status(400).json({ message: "Message text or image is required" });
        }

        let imageURL;
        if (image) {
            if (!isCloudinaryConfigured()) {
                return res
                    .status(500)
                    .json({ message: "Cloudinary credentials are not configured in backend/.env" });
            }
            const uploadResponse = await cloudinary.uploader.upload(image, {
                folder: "chatify/messages",
            });
            imageURL = uploadResponse.secure_url;
        }

        const newMessage = new Message({
            senderID,
            receiverID,
            text: text?.trim() || "",
            image: imageURL,
        });

        await newMessage.save();

        const receiverSocketIds = getReceiverSocketIds(receiverID);
        receiverSocketIds.forEach((socketId) => {
            io.to(socketId).emit("newMessage", newMessage);
        });

        res.status(201).json(newMessage);
    } catch (error) {
        const errMsg = error?.message || error?.error?.message || "Internal Server Error";
        console.log("Error in sendMessage controller: ", errMsg, error);
        res.status(500).json({ message: errMsg });
    }
};

export const markMessagesAsSeen = async (req, res) => {
    try {
        const { id: senderID } = req.params;
        const myID = req.user._id;

        const result = await Message.updateMany(
            { senderID, receiverID: myID, seen: false },
            { $set: { seen: true } }
        );

        if (result.modifiedCount > 0) {
            const senderSocketIds = getReceiverSocketIds(senderID);
            senderSocketIds.forEach((socketId) => {
                io.to(socketId).emit("messagesSeen", { byUserId: String(myID) });
            });
        }

        res.status(200).json({ updatedCount: result.modifiedCount });
    } catch (error) {
        console.log("Error in markMessagesAsSeen controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const reactToMessage = async (req, res) => {
    try {
        const { messageId } = req.params;
        const { emoji } = req.body;
        const userId = req.user._id;

        if (!emoji) {
            return res.status(400).json({ message: "Emoji is required" });
        }

        const message = await Message.findById(messageId);
        if (!message) {
            return res.status(404).json({ message: "Message not found" });
        }

        const isParticipant =
            String(message.senderID) === String(userId) ||
            String(message.receiverID) === String(userId);
        if (!isParticipant) {
            return res.status(403).json({ message: "Not authorized to react to this message" });
        }

        const existingIndex = message.reactions.findIndex(
            (r) => String(r.userId) === String(userId)
        );

        if (existingIndex !== -1) {
            if (message.reactions[existingIndex].emoji === emoji) {
                message.reactions.splice(existingIndex, 1);
            } else {
                message.reactions[existingIndex].emoji = emoji;
            }
        } else {
            message.reactions.push({ userId, emoji });
        }

        await message.save();

        const otherUserId =
            String(message.senderID) === String(userId) ? message.receiverID : message.senderID;
        const otherSocketIds = getReceiverSocketIds(otherUserId);
        otherSocketIds.forEach((socketId) => {
            io.to(socketId).emit("messageReaction", {
                messageId: String(message._id),
                reactions: message.reactions,
            });
        });

        res.status(200).json(message);
    } catch (error) {
        console.log("Error in reactToMessage controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
