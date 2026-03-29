import express from "express";
import { chatController } from "./chat.controller";

const chatRoute = express.Router();

// Create private 1-on-1 chat
chatRoute.post("/private", chatController.createPrivateChat);

// Create group chat
chatRoute.post("/group", chatController.createGroupChat);

// Get all my chats
chatRoute.get("/my-chats", chatController.getMyChats);

// Get single chat by ID
chatRoute.get("/:chatId", chatController.getChatById);

// Add member to group (admin only)
chatRoute.post("/:chatId/add-member", chatController.addMember);

// Leave group
chatRoute.post("/:chatId/leave", chatController.leaveGroup);

export default chatRoute;
