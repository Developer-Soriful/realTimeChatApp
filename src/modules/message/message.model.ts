import mongoose, { Schema, Document } from "mongoose";

export type MessageType = "text" | "image" | "file";
export type MessageStatus = "sent" | "delivered" | "seen";

export interface IMessage extends Document {
  chatId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  content: string;
  type: MessageType;
  status: MessageStatus;
  fileUrl?: string;
  fileName?: string;
  replyTo?: mongoose.Types.ObjectId; // For reply feature
  seenBy: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
      index: true, // Index for fast query
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text",
    },
    status: {
      type: String,
      enum: ["sent", "delivered", "seen"],
      default: "sent",
    },
    fileUrl: String,
    fileName: String,
    replyTo: {
      type: Schema.Types.ObjectId,
      ref: "Message",
    },
    seenBy: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

// Compound index for fetching messages by chat, sorted by time
// This makes "get messages for chat X ordered by time" SUPER fast
messageSchema.index({ chatId: 1, createdAt: -1 });

// Index for sender queries
messageSchema.index({ senderId: 1 });

export const Message = mongoose.model<IMessage>("Message", messageSchema);
