import { Message } from "./message.model";
import { Chat } from "../chat/chat.model";
import { chatService } from "../chat/chat.service";
import mongoose from "mongoose";

export const messageService = {
  // Send message (used by both REST API and Socket)
  async sendMessage(
    chatId: string,
    senderId: string,
    content: string,
    type: "text" | "image" | "file" = "text",
    fileUrl?: string,
    fileName?: string,
    replyTo?: string
  ) {
    // Verify sender is member of chat
    const chat = await Chat.findOne({
      _id: new mongoose.Types.ObjectId(chatId),
      members: { $in: [new mongoose.Types.ObjectId(senderId)] },
    });

    if (!chat) {
      throw new Error("Chat not found or you are not a member");
    }

    // Create message
    const message = await Message.create({
      chatId: new mongoose.Types.ObjectId(chatId),
      senderId: new mongoose.Types.ObjectId(senderId),
      content,
      type,
      fileUrl,
      fileName,
      replyTo: replyTo ? new mongoose.Types.ObjectId(replyTo) : undefined,
      status: "sent",
      seenBy: [new mongoose.Types.ObjectId(senderId)], // Sender has seen it
    });

    // Update chat's last message
    await chatService.updateLastMessage(chatId, message._id.toString());

    // Populate sender info for response
    await message.populate("senderId", "name email avatar");

    return message;
  },

  // Get messages for a chat (with pagination)
  async getChatMessages(
    chatId: string,
    userId: string,
    page: number = 1,
    limit: number = 20
  ) {
    // Verify user is member of chat
    const chat = await Chat.findOne({
      _id: new mongoose.Types.ObjectId(chatId),
      members: { $in: [new mongoose.Types.ObjectId(userId)] },
    });

    if (!chat) {
      throw new Error("Chat not found or access denied");
    }

    const skip = (page - 1) * limit;

    const messages = await Message.find({
      chatId: new mongoose.Types.ObjectId(chatId),
    })
      .populate("senderId", "name email avatar")
      .populate("replyTo", "content senderId")
      .populate("seenBy", "name email")
      .sort({ createdAt: -1 }) // Newest first
      .skip(skip)
      .limit(limit);

    // Get total count for pagination info
    const total = await Message.countDocuments({
      chatId: new mongoose.Types.ObjectId(chatId),
    });

    return {
      messages: messages.reverse(), // Reverse to show oldest first in UI
      pagination: {
        page,
        limit,
        total,
        hasMore: skip + messages.length < total,
      },
    };
  },

  // Mark message as delivered
  async markAsDelivered(messageId: string, userId: string) {
    const message = await Message.findById(messageId);

    if (!message) {
      throw new Error("Message not found");
    }

    // Add to seenBy if not already there
    const userObjectId = new mongoose.Types.ObjectId(userId);
    if (!message.seenBy.includes(userObjectId)) {
      message.seenBy.push(userObjectId);
    }

    // Update status to delivered if not already seen
    if (message.status === "sent") {
      message.status = "delivered";
    }

    await message.save();
    return message;
  },

  // Mark message as seen
  async markAsSeen(messageId: string, userId: string) {
    const message = await Message.findById(messageId);

    if (!message) {
      throw new Error("Message not found");
    }

    // Add to seenBy if not already there
    const userObjectId = new mongoose.Types.ObjectId(userId);
    if (!message.seenBy.includes(userObjectId)) {
      message.seenBy.push(userObjectId);
    }

    message.status = "seen";
    await message.save();

    return message;
  },

  // Mark all messages in chat as seen
  async markAllAsSeen(chatId: string, userId: string) {
    await Message.updateMany(
      {
        chatId: new mongoose.Types.ObjectId(chatId),
        senderId: { $ne: new mongoose.Types.ObjectId(userId) }, // Not my messages
        seenBy: { $nin: [new mongoose.Types.ObjectId(userId)] }, // Haven't seen yet
      },
      {
        $push: { seenBy: new mongoose.Types.ObjectId(userId) },
        $set: { status: "seen" },
      }
    );

    return { success: true };
  },

  // Delete message (only sender can delete)
  async deleteMessage(messageId: string, userId: string) {
    const message = await Message.findOne({
      _id: new mongoose.Types.ObjectId(messageId),
      senderId: new mongoose.Types.ObjectId(userId),
    });

    if (!message) {
      throw new Error("Message not found or you are not the sender");
    }

    await Message.findByIdAndDelete(messageId);
    return { message: "Message deleted" };
  },
};
