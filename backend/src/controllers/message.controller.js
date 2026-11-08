import User from "../models/user.model.js";
import Message from "../models/message.model.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserID = req.user._id;
    const filteredUsers = await User.find({ _id: { $ne: loggedInUserID } }).select("-password");
    res.status(200).json(filteredUsers);


  } catch (error) {
    console.log("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


export const getMessages = async (req, res) => {
  try {
    const {id: userToChatID} = req.params;
    const myID = req.user._id;

    const messages = await Message.find({
        $or: [
            { senderID: myID, receiverID: userToChatID },
            { senderID: userToChatID, receiverID: myID }
        ]
    })

    res.status(200).json(messages);

  } catch (error) {
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const sendMessage = async (req, res) => {
    try {
        const {text, image} = req.body;
        const {id: receiverID} = req.params;
        const senderID = req.user._id;

        let imageURL;
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageURL = uploadResponse.secure_url;
        }

        const newMessage = new Message({
            senderID,
            receiverID,
            text,
            image: imageURL
        });

        await newMessage.save();

        //realtime functionality goes here

        res.status(201).json(newMessage);

    } catch (error) {
        console.log("Error in sendMessage controller: ", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};