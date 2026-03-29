import mongoose, { Schema, Document } from "mongoose";

export type CallType = "audio" | "video";
export type CallStatus = "pending" | "ongoing" | "completed" | "missed" | "rejected";

export interface ICall extends Document {
  callerId: mongoose.Types.ObjectId;
  receiverId: mongoose.Types.ObjectId;
  chatId?: mongoose.Types.ObjectId;
  type: CallType;
  status: CallStatus;
  startedAt?: Date;
  answeredAt?: Date;
  endedAt?: Date;
  duration?: number; // in seconds
  endedBy?: mongoose.Types.ObjectId;
  endReason?: string; // "completed", "missed", "rejected", "busy", "error"
}

const callSchema = new Schema<ICall>(
  {
    callerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    receiverId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
    },
    type: {
      type: String,
      enum: ["audio", "video"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "ongoing", "completed", "missed", "rejected"],
      default: "pending",
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    answeredAt: Date,
    endedAt: Date,
    duration: Number, // seconds
    endedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    endReason: {
      type: String,
      enum: ["completed", "missed", "rejected", "busy", "error", "timeout"],
    },
  },
  { timestamps: true }
);

// Index for call history queries
callSchema.index({ callerId: 1, createdAt: -1 });
callSchema.index({ receiverId: 1, createdAt: -1 });
callSchema.index({ status: 1 }); // For finding ongoing calls

export const Call = mongoose.model<ICall>("Call", callSchema);
