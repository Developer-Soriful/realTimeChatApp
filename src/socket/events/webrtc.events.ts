import { callService } from "../../modules/call/call.service";
import { onlineUsers, getIO } from "../socket.server";

// Store active calls in memory: callId -> { callerId, receiverId, chatId }
export const activeCalls = new Map<
  string,
  {
    callerId: string;
    receiverId: string;
    chatId?: string;
    type: "audio" | "video";
  }
>();

// WebRTC Signaling Service
export const webrtcService = {
  // Initiate a call
  async initiateCall(
    callerId: string,
    receiverId: string,
    chatId: string | null,
    type: "audio" | "video",
    callerSocketId: string
  ) {
    const io = getIO();

    // Check if receiver is online
    const receiverSocketId = onlineUsers.get(receiverId);

    if (!receiverSocketId) {
      return {
        success: false,
        error: "User is offline",
      };
    }

    // Create call record in database
    const call = await callService.createCall(callerId, receiverId, chatId, type);

    // Store in active calls
    activeCalls.set(call._id.toString(), {
      callerId,
      receiverId,
      chatId: chatId || undefined,
      type,
    });

    // Notify receiver about incoming call
    io.to(receiverSocketId).emit("incoming_call", {
      callId: call._id,
      callerId,
      chatId,
      type,
      callerSocketId,
    });

    return {
      success: true,
      callId: call._id,
    };
  },

  // Accept call
  async acceptCall(callId: string, receiverSocketId: string) {
    const io = getIO();

    const callData = activeCalls.get(callId);
    if (!callData) {
      return { success: false, error: "Call not found or ended" };
    }

    // Update call status in database
    await callService.answerCall(callId);

    const callerSocketId = onlineUsers.get(callData.callerId);

    // Notify caller that call is accepted
    if (callerSocketId) {
      io.to(callerSocketId).emit("call_accepted", {
        callId,
        receiverSocketId,
        receiverId: callData.receiverId,
      });
    }

    return {
      success: true,
      callerSocketId,
    };
  },

  // Reject call
  async rejectCall(callId: string, receiverId: string) {
    const io = getIO();

    const callData = activeCalls.get(callId);
    if (!callData) {
      return { success: false, error: "Call not found" };
    }

    // Update call status
    await callService.endCall(callId, receiverId, "rejected");

    // Remove from active calls
    activeCalls.delete(callId);

    // Notify caller
    const callerSocketId = onlineUsers.get(callData.callerId);
    if (callerSocketId) {
      io.to(callerSocketId).emit("call_rejected", {
        callId,
        reason: "rejected",
      });
    }

    return { success: true };
  },

  // End call
  async endCall(callId: string, endedBy: string, reason: string = "completed") {
    const io = getIO();

    const callData = activeCalls.get(callId);
    if (!callData) {
      return { success: false, error: "Call not found" };
    }

    // Update call status in database
    await callService.endCall(
      callId,
      endedBy,
      reason as "completed" | "missed" | "rejected" | "busy" | "error" | "timeout"
    );

    // Remove from active calls
    activeCalls.delete(callId);

    // Notify both parties
    const callerSocketId = onlineUsers.get(callData.callerId);
    const receiverSocketId = onlineUsers.get(callData.receiverId);

    if (callerSocketId) {
      io.to(callerSocketId).emit("call_ended", {
        callId,
        reason,
        endedBy,
      });
    }

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("call_ended", {
        callId,
        reason,
        endedBy,
      });
    }

    return { success: true };
  },

  // Handle WebRTC Offer (SDP)
  handleOffer(
    callId: string,
    fromUserId: string,
    toUserId: string,
    offer: RTCSessionDescriptionInit
  ) {
    const io = getIO();
    const toSocketId = onlineUsers.get(toUserId);

    if (toSocketId) {
      io.to(toSocketId).emit("webrtc_offer", {
        callId,
        fromUserId,
        offer,
      });
    }
  },

  // Handle WebRTC Answer (SDP)
  handleAnswer(
    callId: string,
    fromUserId: string,
    toUserId: string,
    answer: RTCSessionDescriptionInit
  ) {
    const io = getIO();
    const toSocketId = onlineUsers.get(toUserId);

    if (toSocketId) {
      io.to(toSocketId).emit("webrtc_answer", {
        callId,
        fromUserId,
        answer,
      });
    }
  },

  // Handle ICE Candidate
  handleIceCandidate(
    callId: string,
    fromUserId: string,
    toUserId: string,
    candidate: RTCIceCandidateInit
  ) {
    const io = getIO();
    const toSocketId = onlineUsers.get(toUserId);

    if (toSocketId) {
      io.to(toSocketId).emit("webrtc_ice_candidate", {
        callId,
        fromUserId,
        candidate,
      });
    }
  },

  // Get active call by ID
  getActiveCall(callId: string) {
    return activeCalls.get(callId);
  },
};
