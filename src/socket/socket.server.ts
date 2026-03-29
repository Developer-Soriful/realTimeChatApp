import { Server as HttpServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { messageService } from "../modules/message/message.service";
import { webrtcService, activeCalls } from "./events/webrtc.events";
import { userService } from "./events/user.events";

// Extend Socket type to include user data
export interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: {
    userId: string;
    email: string;
  };
}

let io: SocketIOServer;

// Online users store: userId -> socketId
export const onlineUsers = new Map<string, string>();

export const initSocketServer = (httpServer: HttpServer) => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*", // Configure for production: specify your frontend URL
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Middleware: JWT Authentication
  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
        userId: string;
        email: string;
      };

      socket.userId = decoded.userId;
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.userId} (Socket: ${socket.id})`);

    // Store user as online
    if (socket.userId) {
      onlineUsers.set(socket.userId, socket.id);
      userService.updateOnlineStatus(socket.userId, true);
    }

    // Join personal room (for 1-on-1 notifications)
    socket.join(`user_${socket.userId}`);

    // Handle joining chat rooms
    socket.on("join_chat", (chatId: string) => {
      socket.join(chatId);
      console.log(`User ${socket.userId} joined chat: ${chatId}`);
      socket.emit("joined_chat", { chatId, success: true });
    });

    // Handle leaving chat rooms
    socket.on("leave_chat", (chatId: string) => {
      socket.leave(chatId);
      console.log(`User ${socket.userId} left chat: ${chatId}`);
    });

    // Typing indicators
    socket.on("typing", ({ chatId, isTyping }: { chatId: string; isTyping: boolean }) => {
      socket.to(chatId).emit("typing", {
        chatId,
        userId: socket.userId,
        isTyping,
      });
    });

    // Handle sending messages (PRIMARY REAL-TIME METHOD)
    socket.on(
      "send_message",
      async (
        data: {
          chatId: string;
          content: string;
          type?: "text" | "image" | "file";
          fileUrl?: string;
          fileName?: string;
          replyTo?: string;
        },
        callback?: (response: any) => void
      ) => {
        try {
          if (!socket.userId) {
            if (callback) callback({ success: false, error: "Not authenticated" });
            return;
          }

          // Save message to database
          const message = await messageService.sendMessage(
            data.chatId,
            socket.userId,
            data.content,
            data.type || "text",
            data.fileUrl,
            data.fileName,
            data.replyTo
          );

          // Broadcast to ALL members in the chat room (including sender)
          io.to(data.chatId).emit("receive_message", message);

          // Send confirmation to sender
          if (callback) {
            callback({ success: true, message });
          }

          // Notify offline users (they'll see it when they come online)
          // This is handled by the client rejoining rooms on reconnect
        } catch (error: any) {
          console.error("Error sending message:", error);
          if (callback) {
            callback({ success: false, error: error.message });
          }
        }
      }
    );

    // Mark message as seen
    socket.on(
      "mark_seen",
      async (
        { messageId, chatId }: { messageId: string; chatId: string },
        callback?: (response: any) => void
      ) => {
        try {
          if (!socket.userId) return;

          await messageService.markAsSeen(messageId, socket.userId);

          // Notify other users in chat that this message was seen
          socket.to(chatId).emit("message_seen", {
            messageId,
            seenBy: socket.userId,
            chatId,
          });

          if (callback) callback({ success: true });
        } catch (error: any) {
          console.error("Error marking seen:", error);
          if (callback) callback({ success: false, error: error.message });
        }
      }
    );

    // Mark all messages as seen in a chat
    socket.on(
      "mark_all_seen",
      async (
        { chatId }: { chatId: string },
        callback?: (response: any) => void
      ) => {
        try {
          if (!socket.userId) return;

          await messageService.markAllAsSeen(chatId, socket.userId);

          // Notify other users
          socket.to(chatId).emit("all_messages_seen", {
            chatId,
            seenBy: socket.userId,
          });

          if (callback) callback({ success: true });
        } catch (error: any) {
          if (callback) callback({ success: false, error: error.message });
        }
      }
    );

    // ===== WEBRTC CALL EVENTS =====

    // Initiate call
    socket.on(
      "call_user",
      async (
        data: { receiverId: string; chatId?: string; type: "audio" | "video" },
        callback?: (response: any) => void
      ) => {
        try {
          if (!socket.userId) {
            if (callback) callback({ success: false, error: "Not authenticated" });
            return;
          }

          const result = await webrtcService.initiateCall(
            socket.userId,
            data.receiverId,
            data.chatId || null,
            data.type,
            socket.id
          );

          if (callback) callback(result);
        } catch (error: any) {
          console.error("Error initiating call:", error);
          if (callback) callback({ success: false, error: error.message });
        }
      }
    );

    // Accept call
    socket.on(
      "accept_call",
      async (
        data: { callId: string },
        callback?: (response: any) => void
      ) => {
        try {
          const result = await webrtcService.acceptCall(data.callId, socket.id);
          if (callback) callback(result);
        } catch (error: any) {
          if (callback) callback({ success: false, error: error.message });
        }
      }
    );

    // Reject call
    socket.on(
      "reject_call",
      async (
        data: { callId: string },
        callback?: (response: any) => void
      ) => {
        try {
          if (!socket.userId) return;
          const result = await webrtcService.rejectCall(data.callId, socket.userId);
          if (callback) callback(result);
        } catch (error: any) {
          if (callback) callback({ success: false, error: error.message });
        }
      }
    );

    // End call
    socket.on(
      "end_call",
      async (
        data: { callId: string; reason?: string },
        callback?: (response: any) => void
      ) => {
        try {
          if (!socket.userId) return;
          const result = await webrtcService.endCall(
            data.callId,
            socket.userId,
            data.reason || "completed"
          );
          if (callback) callback(result);
        } catch (error: any) {
          if (callback) callback({ success: false, error: error.message });
        }
      }
    );

    // WebRTC Signaling: Offer
    socket.on(
      "webrtc_offer",
      (data: { callId: string; toUserId: string; offer: RTCSessionDescriptionInit }) => {
        if (!socket.userId) return;
        webrtcService.handleOffer(data.callId, socket.userId, data.toUserId, data.offer);
      }
    );

    // WebRTC Signaling: Answer
    socket.on(
      "webrtc_answer",
      (data: { callId: string; toUserId: string; answer: RTCSessionDescriptionInit }) => {
        if (!socket.userId) return;
        webrtcService.handleAnswer(data.callId, socket.userId, data.toUserId, data.answer);
      }
    );

    // WebRTC Signaling: ICE Candidate
    socket.on(
      "webrtc_ice_candidate",
      (data: { callId: string; toUserId: string; candidate: RTCIceCandidateInit }) => {
        if (!socket.userId) return;
        webrtcService.handleIceCandidate(data.callId, socket.userId, data.toUserId, data.candidate);
      }
    );

    // Handle disconnect - clean up any active calls
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.userId}`);

      // End any active calls this user is in
      if (socket.userId) {
        for (const [callId, callData] of activeCalls.entries()) {
          if (callData.callerId === socket.userId || callData.receiverId === socket.userId) {
            webrtcService.endCall(callId, socket.userId, "error").catch(console.error);
          }
        }

        onlineUsers.delete(socket.userId);
        userService.updateOnlineStatus(socket.userId, false);
      }
    });
  });

  return io;
};

// Get IO instance (for use in other modules)
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized!");
  }
  return io;
};

// Check if user is online
export const isUserOnline = (userId: string): boolean => {
  return onlineUsers.has(userId);
};

// Get socket ID of online user
export const getUserSocketId = (userId: string): string | undefined => {
  return onlineUsers.get(userId);
};
