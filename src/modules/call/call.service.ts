import { Call } from "./call.model";
import mongoose from "mongoose";

export const callService = {
  // Create call record when initiating
  async createCall(
    callerId: string,
    receiverId: string,
    chatId: string | null,
    type: "audio" | "video"
  ) {
    const call = await Call.create({
      callerId: new mongoose.Types.ObjectId(callerId),
      receiverId: new mongoose.Types.ObjectId(receiverId),
      chatId: chatId ? new mongoose.Types.ObjectId(chatId) : undefined,
      type,
      status: "pending",
      startedAt: new Date(),
    });

    return call;
  },

  // Mark call as answered
  async answerCall(callId: string) {
    const call = await Call.findByIdAndUpdate(
      callId,
      {
        status: "ongoing",
        answeredAt: new Date(),
      },
      { new: true }
    );

    return call;
  },

  // End call
  async endCall(
    callId: string,
    endedBy: string,
    endReason: "completed" | "missed" | "rejected" | "busy" | "error" | "timeout"
  ) {
    const call = await Call.findById(callId);

    if (!call) {
      throw new Error("Call not found");
    }

    const endedAt = new Date();
    let duration = 0;

    // Calculate duration if call was answered
    if (call.answeredAt) {
      duration = Math.floor((endedAt.getTime() - call.answeredAt.getTime()) / 1000);
    }

    call.status = endReason === "completed" ? "completed" : endReason === "missed" ? "missed" : "rejected";
    call.endedAt = endedAt;
    call.duration = duration;
    call.endedBy = new mongoose.Types.ObjectId(endedBy);
    call.endReason = endReason;

    await call.save();
    return call;
  },

  // Get call by ID
  async getCallById(callId: string) {
    return Call.findById(callId)
      .populate("callerId", "name email avatar")
      .populate("receiverId", "name email avatar");
  },

  // Get user's call history
  async getCallHistory(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const calls = await Call.find({
      $or: [
        { callerId: new mongoose.Types.ObjectId(userId) },
        { receiverId: new mongoose.Types.ObjectId(userId) },
      ],
    })
      .populate("callerId", "name email avatar")
      .populate("receiverId", "name email avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Call.countDocuments({
      $or: [
        { callerId: new mongoose.Types.ObjectId(userId) },
        { receiverId: new mongoose.Types.ObjectId(userId) },
      ],
    });

    return {
      calls,
      pagination: {
        page,
        limit,
        total,
        hasMore: skip + calls.length < total,
      },
    };
  },

  // Get ongoing call for user
  async getOngoingCall(userId: string) {
    return Call.findOne({
      status: "ongoing",
      $or: [
        { callerId: new mongoose.Types.ObjectId(userId) },
        { receiverId: new mongoose.Types.ObjectId(userId) },
      ],
    })
      .populate("callerId", "name email avatar")
      .populate("receiverId", "name email avatar");
  },

  // Missed calls count
  async getMissedCallsCount(userId: string) {
    return Call.countDocuments({
      receiverId: new mongoose.Types.ObjectId(userId),
      status: "missed",
      seen: { $ne: true },
    });
  },
};
