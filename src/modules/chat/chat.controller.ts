import { Request, Response } from "express";
import { chatService } from "./chat.service";

export const chatController = {
  // Create 1-on-1 chat
  createPrivateChat: async (req: Request, res: Response) => {
    try {
      const { userId } = req.body; // Other user's ID
      const currentUserId = (req as any).user?.userId; // From JWT middleware

      const result = await chatService.createPrivateChat(currentUserId, userId);
      res.status(result.isNew ? 201 : 200).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Create group chat
  createGroupChat: async (req: Request, res: Response) => {
    try {
      const { groupName, members } = req.body;
      const adminId = (req as any).user?.userId;

      const chat = await chatService.createGroupChat(adminId, groupName, members);
      res.status(201).json(chat);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get all chats for logged-in user
  getMyChats: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.userId;
      const chats = await chatService.getUserChats(userId);
      res.json(chats);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get single chat details
  getChatById: async (req: Request, res: Response) => {
    try {
      const chatId = req.params.chatId as string;
      const userId = (req as any).user?.userId;

      const chat = await chatService.getChatById(chatId, userId);
      res.json(chat);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Add member to group (admin only)
  addMember: async (req: Request, res: Response) => {
    try {
      const chatId = req.params.chatId as string;
      const { userId: newMemberId } = req.body;
      const adminId = (req as any).user?.userId;

      const chat = await chatService.addMemberToGroup(chatId, adminId, newMemberId);
      res.json(chat);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Leave group
  leaveGroup: async (req: Request, res: Response) => {
    try {
      const chatId = req.params.chatId as string;
      const userId = (req as any).user?.userId;

      const result = await chatService.leaveGroup(chatId, userId);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },
};
