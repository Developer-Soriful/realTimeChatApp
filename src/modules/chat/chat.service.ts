import { Chat } from "./chat.model";
import mongoose from "mongoose";

export const chatService = {
  // Create 1-on-1 chat (private chat between 2 users)
  async createPrivateChat(userId1: string, userId2: string) {
    const id1 = new mongoose.Types.ObjectId(userId1);
    const id2 = new mongoose.Types.ObjectId(userId2);

    // Check if chat already exists between these 2 users
    const existingChat = await Chat.findOne({
      isGroup: false,
      members: { $all: [id1, id2], $size: 2 },
    });

    if (existingChat) {
      return { chat: existingChat, isNew: false };
    }

    // Create new private chat
    const chat = await Chat.create({
      isGroup: false,
      members: [id1, id2],
    });

    return { chat, isNew: true };
  },

  // Create group chat
  async createGroupChat(adminId: string, groupName: string, memberIds: string[]) {
    const members = memberIds.map((id) => new mongoose.Types.ObjectId(id));
    members.push(new mongoose.Types.ObjectId(adminId)); // Admin is also a member

    const chat = await Chat.create({
      isGroup: true,
      groupName,
      admin: new mongoose.Types.ObjectId(adminId),
      members,
    });

    return chat;
  },

  // Get all chats for a user (with last message populated)
  async getUserChats(userId: string) {
    const chats = await Chat.find({
      members: { $in: [new mongoose.Types.ObjectId(userId)] },
    })
      .populate("members", "name email avatar isOnline lastSeen")
      .populate("lastMessage")
      .populate("admin", "name email")
      .sort({ updatedAt: -1 });

    return chats;
  },

  // Get single chat by ID
  async getChatById(chatId: string, userId: string) {
    const chat = await Chat.findOne({
      _id: new mongoose.Types.ObjectId(chatId),
      members: { $in: [new mongoose.Types.ObjectId(userId)] }, // User must be member
    })
      .populate("members", "name email avatar isOnline lastSeen")
      .populate("admin", "name email");

    if (!chat) {
      throw new Error("Chat not found or access denied");
    }

    return chat;
  },

  // Add member to group chat (only admin can add)
  async addMemberToGroup(chatId: string, adminId: string, newMemberId: string) {
    const chat = await Chat.findOne({
      _id: new mongoose.Types.ObjectId(chatId),
      admin: new mongoose.Types.ObjectId(adminId),
      isGroup: true,
    });

    if (!chat) {
      throw new Error("Chat not found or you are not admin");
    }

    const memberObjectId = new mongoose.Types.ObjectId(newMemberId);

    // Check if already member
    if (chat.members.includes(memberObjectId)) {
      throw new Error("User is already a member");
    }

    chat.members.push(memberObjectId);
    await chat.save();

    return chat;
  },

  // Leave group chat
  async leaveGroup(chatId: string, userId: string) {
    const chat = await Chat.findById(chatId);

    if (!chat || !chat.isGroup) {
      throw new Error("Group chat not found");
    }

    // Remove user from members
    chat.members = chat.members.filter(
      (member) => member.toString() !== userId
    ) as mongoose.Types.ObjectId[];

    // If no members left, delete the chat
    if (chat.members.length === 0) {
      await Chat.findByIdAndDelete(chatId);
      return { message: "Group deleted - no members left" };
    }

    // If admin leaves, assign new admin
    if (chat.admin?.toString() === userId && chat.members.length > 0) {
      chat.admin = chat.members[0];
    }

    await chat.save();
    return chat;
  },

  // Update last message reference (called when new message sent)
  async updateLastMessage(chatId: string, messageId: string) {
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: new mongoose.Types.ObjectId(messageId),
    });
  },
};
