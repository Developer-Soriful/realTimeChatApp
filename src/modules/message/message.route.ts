import express from "express";
import { messageController } from "./message.controller";

const messageRoute = express.Router();

// Send message (REST fallback, primary is Socket)
messageRoute.post("/", messageController.sendMessage);

// Get messages for a chat (with pagination)
messageRoute.get("/chat/:chatId", messageController.getChatMessages);

// Mark single message as seen
messageRoute.patch("/:messageId/seen", messageController.markAsSeen);

// Mark all messages in chat as seen
messageRoute.patch("/chat/:chatId/seen-all", messageController.markAllAsSeen);

// Delete message
messageRoute.delete("/:messageId", messageController.deleteMessage);

export default messageRoute;
