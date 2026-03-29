import morgan from "morgan";
import helmet from "helmet";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoute from "./modules/auth/auth.route";
import chatRoute from "./modules/chat/chat.route";
import messageRoute from "./modules/message/message.route";
import callRoute from "./modules/call/call.route";
import { authMiddleware } from "./middlewares/auth.middleware";
import mongoose from "mongoose";

dotenv.config();

const app = express();

// Debug: Log every request
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

// mongodb connection
mongoose.connect(process.env.MONGO_URI!)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Error connecting to MongoDB:", err));

// Routes

// Auth routes (public)
app.use("/api/auth", authRoute);

// Protected routes (require JWT)
app.use("/api/chats", authMiddleware, chatRoute);
app.use("/api/messages", authMiddleware, messageRoute);
app.use("/api/calls", authMiddleware, callRoute);

// WebRTC ICE/TURN server config (public - needed by clients)
app.get("/api/webrtc/config", (req, res) => {
  res.json({
    iceServers: [
      { urls: process.env.STUN_SERVER || "stun:stun.l.google.com:19302" },
      {
        urls: process.env.TURN_SERVER,
        username: process.env.TURN_USERNAME,
        credential: process.env.TURN_PASSWORD,
      },
    ],
  });
});

// Test route
app.get("/", (req, res) => {
  res.send("Hello World");
});

// 404 handler with debug info
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
    method: req.method,
    url: req.url,
    path: req.path
  });
});

export default app;
