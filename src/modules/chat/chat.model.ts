import mongoose, { Schema, Document } from "mongoose";

export interface IChat extends Document {
  isGroup: boolean;
  members: mongoose.Types.ObjectId[];
  groupName?: string;
  admin?: mongoose.Types.ObjectId;
  lastMessage?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const chatSchema = new Schema<IChat>(
  {
    isGroup: {
      type: Boolean,
      default: false,
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    groupName: {
      type: String,
      trim: true,
    },
    admin: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
    },
  },
  { timestamps: true }
);

// Index for fast query - find chats by member
chatSchema.index({ members: 1 });
chatSchema.index({ updatedAt: -1 });

export const Chat = mongoose.model<IChat>("Chat", chatSchema);
