import { Request, Response } from "express";
import { messageService } from "./message.service";

export const messageController = {
  // Send message via REST API (fallback, primary is Socket)
  sendMessage: async (req: Request, res: Response) => {
    try {
      const { chatId, content, type, fileUrl, fileName, replyTo } = req.body;
      const senderId = (req as any).user?.userId;

      const message = await messageService.sendMessage(
        chatId,
        senderId,
        content,
        type,
        fileUrl,
        fileName,
        replyTo
      );

      res.status(201).json(message);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get messages for a chat
  getChatMessages: async (req: Request, res: Response) => {
    try {
      const chatId = req.params.chatId as string;
      const userId = (req as any).user?.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await messageService.getChatMessages(
        chatId,
        userId,
        page,
        limit
      );

      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Mark message as seen
  markAsSeen: async (req: Request, res: Response) => {
    try {
      const messageId = req.params.messageId as string;
      const userId = (req as any).user?.userId;

      const message = await messageService.markAsSeen(messageId, userId);
      res.json(message);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Mark all messages in chat as seen
  markAllAsSeen: async (req: Request, res: Response) => {
    try {
      const chatId = req.params.chatId as string;
      const userId = (req as any).user?.userId;

      const result = await messageService.markAllAsSeen(chatId, userId);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Delete message
  deleteMessage: async (req: Request, res: Response) => {
    try {
      const messageId = req.params.messageId as string;
      const userId = (req as any).user?.userId;

      const result = await messageService.deleteMessage(messageId, userId);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },
};
