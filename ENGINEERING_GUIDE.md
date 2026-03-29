# 🏗️ Engineering Deep Dive: Real-Time Chat Application

> **Written for engineers who want to understand production-grade chat architecture like WhatsApp/Messenger**

---

## 📚 Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Why This Tech Stack?](#2-why-this-tech-stack)
3. [Module Deep Dive](#3-module-deep-dive)
4. [Data Flow Architecture](#4-data-flow-architecture)
5. [Design Patterns Used](#5-design-patterns-used)
6. [Scalability & Performance](#6-scalability--performance)
7. [Security Implementation](#7-security-implementation)
8. [WebRTC Deep Dive](#8-webrtc-deep-dive)
9. [Database Design Rationale](#9-database-design-rationale)
10. [Common Pitfalls & Solutions](#10-common-pitfalls--solutions)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER (React/Flutter/Web)                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   WebRTC    │  │  Socket.IO  │  │  REST API   │  │   Local Storage     │ │
│  │  (Media)    │  │ (Real-time) │  │  (HTTP)     │  │   (Offline Queue)   │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └─────────────────────┘ │
└─────────┼────────────────┼────────────────┼──────────────────────────────────┘
          │                │                │
          ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      API GATEWAY LAYER (Express.js)                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      Express Application (app.ts)                    │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────────┐   │   │
│  │  │ Auth Route │  │ Chat Route │  │Message Rte │  │  Call Route    │   │   │
│  │  │  /api/auth │  │/api/chats  │  │/api/messag │  │  /api/calls    │   │   │
│  │  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  └───────┬────────┘   │   │
│  │        │               │               │                 │            │   │
│  │  ┌─────▼───────────────▼───────────────▼─────────────────▼────────┐ │   │
│  │  │              JWT Auth Middleware (authMiddleware)              │ │   │
│  │  │         Verifies Bearer token → Attaches user to req            │ │   │
│  │  └────────────────────────────────────────────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      REAL-TIME LAYER (Socket.IO)                            │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                   Socket Server (socket.server.ts)                   │   │
│  │                                                                     │   │
│  │  ┌─────────────────────────────────────────────────────────────┐   │   │
│  │  │  JWT Middleware (io.use) - Authenticates every socket conn   │   │   │
│  │  └─────────────────────────────────────────────────────────────┘   │   │
│  │                                                                     │   │
│  │  ┌────────────────────────────────────────────────────────────────┐│   │
│  │  │  Connection Handler (io.on('connection'))                       ││   │
│  │  │  ├── join_chat / leave_chat  (Room management)                ││   │
│  │  │  ├── send_message            (Save + Broadcast)               ││   │
│  │  │  ├── typing                  (Real-time indicator)            ││   │
│  │  │  ├── mark_seen               (Status tracking)                ││   │
│  │  │  ├── call_user               (WebRTC call initiation)         ││   │
│  │  │  ├── accept_call / reject_call/ end_call                     ││   │
│  │  │  ├── webrtc_offer / webrtc_answer / webrtc_ice_candidate      ││   │
│  │  │  └── disconnect             (Cleanup + End active calls)      ││   │
│  │  └────────────────────────────────────────────────────────────────┘│   │
│  │                                                                     │   │
│  │  onlineUsers: Map<string, string>  ← userId → socketId              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     SERVICE LAYER (Business Logic)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │auth.service  │  │chat.service  │  │message.servic│  │call.service      │  │
│  │              │  │              │  │e             │  │                  │  │
│  │• registerUser│  │• createChat  │  │• sendMessage │  │• createCall      │  │
│  │• verifyOtp   │  │• getUserChats│  │• getMessages │  │• answerCall      │  │
│  │• loginUser   │  │• addMember   │  │• markAsSeen  │  │• endCall         │  │
│  │• bcrypt+JWT  │  │• leaveGroup  │  │• deleteMsg   │  │• getCallHistory  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────────┘  │
│  ┌─────────────────────────────────────────────────────────────────────────┐  │
│  │                    webrtcService (webrtc.events.ts)                    │  │
│  │   • Signaling logic for WebRTC: initiate, accept, reject, end        │  │
│  │   • activeCalls: Map - In-memory tracking of ongoing calls           │  │
│  └─────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      DATA LAYER (MongoDB + Mongoose)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │    User      │  │    Chat      │  │   Message    │  │      Call        │  │
│  │    Model     │  │    Model     │  │    Model     │  │     Model        │  │
│  │              │  │              │  │              │  │                  │  │
│  │• name        │  │• isGroup     │  │• chatId      │  │• callerId        │  │
│  │• email       │  │• members[]   │  │• senderId    │  │• receiverId      │  │
│  │• password    │  │• groupName   │  │• content     │  │• status           │  │
│  │• isVerified  │  │• admin       │  │• status      │  │• startedAt       │  │
│  │• isOnline    │  │• lastMessage │  │• seenBy[]    │  │• duration         │  │
│  │• lastSeen    │  │              │  │• replyTo     │  │• endedBy          │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Why This Tech Stack?

### 2.1 Node.js + TypeScript

**Why Node.js?**
```typescript
// WhatsApp engineers chose Node.js because:
// 1. Single-threaded event loop = Perfect for I/O-heavy chat (10k+ concurrent sockets)
// 2. JSON-native = No serialization overhead for JavaScript clients
// 3. Same language across stack = Full-stack TypeScript

// DON'T use Python/Django for real-time: GIL blocks concurrent socket handling
// DON'T use PHP/Laravel: Request-response model doesn't fit persistent connections
```

**Why TypeScript?**
```typescript
// Without TypeScript (JavaScript):
function sendMessage(data) { // What is data? No IDE help
  return db.messages.insert(data); // Typo goes unnoticed
}

// With TypeScript:
interface SendMessagePayload {
  chatId: string;
  content: string;
  type: "text" | "image" | "file";
}

function sendMessage(data: SendMessagePayload): Promise<IMessage> {
  return db.messages.insert(data); // Autocomplete + type checking
}

// Production apps need this: 40% fewer bugs, faster refactoring
```

### 2.2 MongoDB (vs PostgreSQL for chat)

**Why MongoDB?**
```typescript
// Chat data is document-shaped (flexible schema)
// Messages don't need strict relational constraints

// PostgreSQL approach (complex joins):
SELECT m.*, u.name, u.avatar 
FROM messages m
JOIN users u ON m.sender_id = u.id
JOIN chats c ON m.chat_id = c.id
WHERE c.id = ?;

// MongoDB approach (embedded/populated):
Message.find({ chatId }).populate("senderId", "name avatar");
// Single query, no joins, faster for read-heavy chat

// Schema flexibility:
// - Message can have "replyTo" field sometimes
// - Call can have "duration" only when ended
// - MongoDB handles this naturally, SQL requires NULL columns
```

**When to use PostgreSQL instead:**
- Financial transactions (ACID critical)
- Complex reporting queries
- Many-to-many with complex business rules

### 2.3 Socket.IO (vs WebSocket native)

**Why Socket.IO over native WebSocket?**
```typescript
// Native WebSocket problems:
// 1. No automatic reconnection
// 2. No room management (have to build it yourself)
// 3. No fallback for old browsers
// 4. Binary data handling is manual

// Socket.IO provides:
io.to("chat_123").emit("message", data); // Rooms built-in
socket.on("disconnect", () => {...});     // Automatic cleanup
io.use((socket, next) => {...});         // Middleware support

// Ping/pong for connection health:
pingTimeout: 60000,    // Consider dead after 60s
pingInterval: 25000,    // Check every 25s
```

---

## 3. Module Deep Dive

### 3.1 Authentication Module (`src/modules/auth/`)

**Architecture Pattern:** JWT with OTP verification

```typescript
// Why OTP instead of email link?
// - Faster UX (no app switching)
// - Works in countries with poor email infrastructure
// - Can be delivered via SMS later

// auth.service.ts - registerUser()
const otp = generateOtp(); // 6-digit numeric
const user = await User.create({
  name, email, password: hashed,
  otp,
  otpExpiry: new Date(Date.now() + 5 * 60 * 1000) // 5 min TTL
});

// Security considerations:
// 1. OTP is NOT stored hashed (it's temporary, 5 min lifetime)
// 2. bcrypt saltRounds = 10 (perfect balance: speed vs security)
// 3. JWT expiresIn = '7d' (long for mobile apps, shorter for web)
```

**Token Flow:**
```
Client          Server          Database
  │  Register     │               │
  │──────────────→│               │
  │               │  Create User  │
  │               │──────────────→│
  │  OTP + Email  │               │
  │←──────────────│               │
  │  Verify OTP   │               │
  │──────────────→│               │
  │               │  isVerified=true│
  │               │──────────────→│
  │  Login        │               │
  │──────────────→│               │
  │  JWT Token    │               │
  │←──────────────│               │
  │               │               │
  │  API Request  │               │
  │  + Bearer Token              │
  │─────────────────────────────→│
  │               │               │
```

### 3.2 Chat Module (`src/modules/chat/`)

**Key Design Decision:**
```typescript
// Single collection for both 1-on-1 and group chats
// This is how WhatsApp does it internally

interface IChat {
  isGroup: boolean;           // false = 1-on-1, true = group
  members: ObjectId[];       // 2 users for 1-on-1, N users for group
  groupName?: string;         // only for groups
  admin?: ObjectId;          // only for groups
  lastMessage?: ObjectId;    // for chat list preview
}

// Why this design?
// 1. Unified API (same endpoints for both)
// 2. Message collection doesn't care about chat type
// 3. Easy to convert 1-on-1 to group later (WhatsApp feature)

// Create private chat with deduplication:
async createPrivateChat(userId1: string, userId2: string) {
  // Check if chat exists - prevents duplicate 1-on-1 chats
  const existing = await Chat.findOne({
    isGroup: false,
    members: { $all: [id1, id2], $size: 2 }
  });
  
  if (existing) return { chat: existing, isNew: false };
  
  // Create new chat
  return { chat: newChat, isNew: true };
}
```

### 3.3 Message Module (`src/modules/message/`)

**Critical Feature: Message Status Tracking**

```typescript
enum MessageStatus {
  "sent" = Message created in DB
  "delivered" = Received by at least one member
  "seen" = All members have viewed
}

// Why track per-user with seenBy[] ?
// WhatsApp shows "✓✓" (delivered) vs "✓✓ Blue" (seen)
// This requires knowing WHO saw it, not just boolean

// message.model.ts
seenBy: ObjectId[]  // Array of user IDs who saw message

// Mark as seen:
async markAsSeen(messageId: string, userId: string) {
  if (!message.seenBy.includes(userId)) {
    message.seenBy.push(userId);
  }
  
  // Update status based on all members
  const chatMembers = await getChatMembers(message.chatId);
  const allSeen = chatMembers.every(m => 
    message.seenBy.includes(m)
  );
  
  message.status = allSeen ? "seen" : "delivered";
}
```

**Pagination Pattern:**
```typescript
// Wrong way (skips unstable with new messages):
.skip(page * limit).limit(limit)

// Right way (cursor-based, stable):
.sort({ createdAt: -1 })  // Newest first
.skip((page - 1) * limit)
.limit(limit)

// Return messages reversed for UI display:
return { messages: messages.reverse() }  // Oldest first in UI
```

### 3.4 Call Module (`src/modules/call/`)

**Call Lifecycle:**
```
pending → ongoing → completed/missed/rejected
  │         │
  │         └── answeredAt timestamp
  │              duration calculation
  └── startedAt timestamp
```

```typescript
// call.service.ts - endCall logic
async endCall(callId: string, endedBy: string, reason: string) {
  const call = await Call.findById(callId);
  
  // Calculate duration only if answered
  if (call.answeredAt) {
    duration = (endedAt - call.answeredAt) / 1000;
  }
  
  // Status mapping
  call.status = reason === "completed" ? "completed" 
              : reason === "missed" ? "missed" 
              : "rejected";
}
```

---

## 4. Data Flow Architecture

### 4.1 Real-Time Message Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  User A  │     │ Socket.IO│     │ Message  │     │  User B  │
│ (Sender) │     │ Server   │     │ Service  │     │(Receiver)│
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ send_message   │                │                │
     │───────────────→│                │                │
     │                │ Validate JWT   │                │
     │                │ (socket.userId)│                │
     │                │                │                │
     │                │ sendMessage()  │                │
     │                │───────────────→│                │
     │                │                │ Verify member  │
     │                │                │ Create message │
     │                │                │ Update chat    │
     │                │                │ lastMessage    │
     │                │←──────────────│                │
     │                │                │                │
     │                │ io.to(chatId)  │                │
     │                │ .emit("receive")                │
     │                │───────────────┼───────────────→│
     │                │                │                │
     │ callback({success})            │                │
     │←───────────────│                │                │
     │                │                │                │
```

### 4.2 WebRTC Call Flow

```
Phase 1: Signaling (through your server)
┌─────────┐                    ┌─────────┐                    ┌─────────┐
│ Caller  │                    │ Server  │                    │Receiver │
└────┬────┘                    └────┬────┘                    └────┬────┘
     │                             │                             │
     │ call_user                   │                             │
     │────────────────────────────→│                             │
     │                             │ Create call record          │
     │                             │ Store in activeCalls Map    │
     │                             │                             │
     │                             │ incoming_call               │
     │                             │────────────────────────────→│
     │                             │                             │
     │                             │ accept_call                 │
     │                             │←────────────────────────────│
     │                             │                             │
     │ call_accepted               │                             │
     │←────────────────────────────│                             │
     │                             │                             │

Phase 2: WebRTC Negotiation (P2P, server only forwards)
┌─────────┐                    ┌─────────┐                    ┌─────────┐
│ Caller  │                    │ Server  │                    │Receiver │
└────┬────┘                    └────┬────┘                    └────┬────┘
     │                             │                             │
     │ createOffer()               │                             │
     │ setLocalDescription()       │                             │
     │                             │                             │
     │ webrtc_offer                │                             │
     │────────────────────────────→│ webrtc_offer                │
     │                             │────────────────────────────→│
     │                             │                             │ setRemoteDescription()
     │                             │                             │ createAnswer()
     │                             │ webrtc_answer               │
     │ webrtc_answer               │←────────────────────────────│
     │←────────────────────────────│                             │
     │ setRemoteDescription()      │                             │
     │                             │                             │
     │                             │ webrtc_ice_candidate        │
     │ webrtc_ice_candidate        │ (forward multiple times)    │
     │←────────────────────────────→│────────────────────────────→│
     │                             │                             │

Phase 3: Direct P2P Connection (STUN/TURN assisted)
┌─────────┐                                               ┌─────────┐
│ Caller  │◄═══════════════════════════════════════════════│Receiver │
│         │         Media Stream (Audio/Video)              │         │
│         │         No server involvement!                  │         │
└─────────┘                                               └─────────┘
```

---

## 5. Design Patterns Used

### 5.1 Service Layer Pattern

```typescript
// WHY: Separates business logic from HTTP handling
// Without this: Controller does everything (messy)
// With this: Reusable business logic

// Controller (HTTP layer):
export const chatController = {
  createPrivateChat: async (req: Request, res: Response) => {
    const { userId } = req.body;
    const result = await chatService.createPrivateChat(
      req.user!.userId, 
      userId
    );
    res.status(201).json(result);
  }
};

// Service (Business logic):
export const chatService = {
  createPrivateChat: async (userId1: string, userId2: string) => {
    // Check existing
    // Create new
    // Return result
    // Can be called from: HTTP API, Socket, Cron job, etc.
  }
};

// BENEFIT: Socket can reuse same logic:
socket.on("create_chat", async (data) => {
  const chat = await chatService.createPrivateChat(
    socket.userId, 
    data.userId
  );
});
```

### 5.2 Repository Pattern (via Mongoose)

```typescript
// Models encapsulate data access
// Controllers/Services don't write raw queries

// Model defines schema + validation:
const userSchema = new Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,  // Auto-normalize
    trim: true
  },
  password: { 
    type: String, 
    required: true,
    select: false     // Never return in queries by default
  }
});

// Service uses model methods:
User.findOne({ email });           // Query
User.create({ ... });              // Insert
User.findByIdAndUpdate(id, data);  // Update
```

### 5.3 Middleware Pattern

```typescript
// Authentication middleware (reusable across routes)
export const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  const decoded = jwt.verify(token, JWT_SECRET);
  req.user = decoded;  // Attach to request
  next();              // Continue to route handler
};

// Apply to protected routes:
app.use("/api/chats", authMiddleware, chatRoute);
app.use("/api/messages", authMiddleware, messageRoute);

// Without middleware: Repeat auth logic in every controller
// With middleware: Write once, apply everywhere
```

### 5.4 Observer Pattern (Socket.IO Events)

```typescript
// Event-driven architecture for real-time
// Decoupled: Sender doesn't know who's listening

// Emit event:
io.to(chatId).emit("receive_message", message);

// Multiple listeners can react:
socket.on("receive_message", (msg) => {
  // Update UI
});

socket.on("receive_message", (msg) => {
  // Play notification sound
});

socket.on("receive_message", (msg) => {
  // Increment unread badge
});
```

---

## 6. Scalability & Performance

### 6.1 Horizontal Scaling Strategy

```
Current (Single Server):
┌─────────────────────────────────────┐
│         Server 1 (Port 5050)        │
│  ┌──────────┐    ┌──────────────┐ │
│  │ HTTP API │    │  Socket.IO   │ │
│  │ Express  │    │   (1 server) │ │
│  └──────────┘    └──────────────┘ │
│           MongoDB (localhost)       │
└─────────────────────────────────────┘

Production (Multi-Server with Redis):
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Server 1   │  │   Server 2   │  │   Server 3   │
│  ┌────────┐  │  │  ┌────────┐  │  │  ┌────────┐  │
│  │Express │  │  │  │Express │  │  │  │Express │  │
│  │SocketIO│  │  │  │SocketIO│  │  │  │SocketIO│  │
│  │Adapter │  │  │  │Adapter │  │  │  │Adapter │  │
│  └───┬────┘  │  │  └───┬────┘  │  │  └───┬────┘  │
└──────┼───────┘  └──────┼───────┘  └──────┼───────┘
       │                 │                 │
       └─────────────────┼─────────────────┘
                         │
              ┌──────────┴──────────┐
              │   Redis Adapter     │ ← Enables cross-server emit
              │   (pub/sub)         │
              └──────────┬──────────┘
                         │
              ┌──────────┴──────────┐
              │    MongoDB Atlas    │ ← Replica set for reads
              │   (Primary-Replica) │
              └─────────────────────┘
```

**Socket.IO Redis Adapter:**
```typescript
// When Server 1 emits, Server 2 and 3 receive via Redis
import { createAdapter } from "@socket.io/redis-adapter";

io.adapter(createAdapter(pubClient, subClient));

// Now io.to("room").emit() works across all servers
```

### 6.2 Database Optimization

```typescript
// Index Strategy (in every model file):
userSchema.index({ email: 1 }, { unique: true });     // Login lookups
chatSchema.index({ members: 1 });                      // Get user's chats
messageSchema.index({ chatId: 1, createdAt: -1 });     // Message pagination
callSchema.index({ callerId: 1, createdAt: -1 });       // Call history

// Compound index for common query:
callSchema.index({ 
  $or: [
    { callerId: 1 }, 
    { receiverId: 1 }
  ],
  createdAt: -1 
});
```

### 6.3 Connection Management

```typescript
// Socket.IO config for 10k+ connections:
const io = new SocketIOServer(httpServer, {
  cors: { origin: "*" },
  pingTimeout: 60000,      // Kill dead connections after 60s
  pingInterval: 25000,     // Check every 25s
  transports: ["websocket", "polling"], // Fallback
  perMessageDeflate: true,  // Compress messages
});

// Memory management:
// onlineUsers Map stores only userId → socketId
// That's ~100 bytes per user
// 100k users = ~10MB RAM (trivial)
```

---

## 7. Security Implementation

### 7.1 Authentication Security

```typescript
// Password hashing (bcrypt):
const hashedPassword = await bcrypt.hash(password, 10);
// saltRounds = 10 means 2^10 = 1024 iterations
// Takes ~100ms to hash (slow = secure against brute force)

// JWT configuration:
jwt.sign(
  { userId: user._id },
  process.env.JWT_SECRET,     // Never commit this!
  { expiresIn: '7d' }         // Short for web, longer for mobile
);

// Password field protection:
password: { 
  type: String, 
  select: false  // User.find() won't return password
}
// Must explicitly: User.find().select('+password')
```

### 7.2 Input Validation

```typescript
// Never trust client input!
// Use Zod for runtime validation:

import { z } from 'zod';

const sendMessageSchema = z.object({
  chatId: z.string().regex(/^[0-9a-fA-F]{24}$/), // MongoDB ObjectId
  content: z.string().min(1).max(5000),         // Max 5000 chars
  type: z.enum(['text', 'image', 'file'])
});

// Validate before processing:
const validated = sendMessageSchema.parse(req.body);
```

### 7.3 Authorization Checks

```typescript
// Every operation checks ownership:

// Can I see this chat?
const chat = await Chat.findOne({
  _id: chatId,
  members: { $in: [userId] }  // Must be member
});

// Can I delete this message?
const message = await Message.findOne({
  _id: messageId,
  senderId: userId  // Must be sender
});

// Can I add member to this group?
const chat = await Chat.findOne({
  _id: chatId,
  admin: userId,    // Must be admin
  isGroup: true
});
```

---

## 8. WebRTC Deep Dive

### 8.1 Signaling vs Media

```typescript
// YOUR SERVER DOES NOT HANDLE MEDIA!
// It only exchanges connection info (SDP/ICE)

// Signaling (through server):
webrtc_offer     → SDP (Session Description Protocol)
webrtc_answer    → SDP response
webrtc_ice_candidate → Network path info

// Media (P2P, direct between browsers):
Audio/Video streams → Direct WebRTC connection
DataChannel → Direct P2P data transfer
```

### 8.2 STUN/TURN Servers

```
Normal Connection (STUN):
┌─────────┐              ┌─────────┐
│ User A  │◄────────────►│ User B  │
│ PublicIP│              │ PublicIP│
└─────────┘              └─────────┘

NAT/Firewall (needs TURN):
┌─────────┐    ┌─────┐    ┌─────────┐
│ User A  │◄──→│TURN │◄──→│ User B  │
│ Behind  │    │Server│    │ Behind  │
│  NAT    │    │      │    │  NAT    │
└─────────┘    └─────┘    └─────────┘

// TURN relays media when P2P fails
// ~90% of calls use STUN only (free)
// ~10% need TURN (paid service)
```

**Free TURN options:**
- Twilio (free tier: 1GB/month)
- Xirsys (free tier)
- Metered.ca (free tier)

### 8.3 Call State Machine

```
┌─────────┐    call_user    ┌─────────┐
│  IDLE   │───────────────→│ PENDING │
└─────────┘                └────┬────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
       ┌──────────┐     ┌──────────┐    ┌──────────┐
       │ ACCEPTED │     │ REJECTED │    │ TIMEOUT  │
       │  (ongoing)     │          │    │ (missed) │
       └────┬─────┘     └──────────┘    └──────────┘
            │
            │ end_call
            ▼
       ┌──────────┐
       │COMPLETED │
       │or MISSED │
       └──────────┘
```

---

## 9. Database Design Rationale

### 9.1 Schema Design Decisions

```typescript
// User Model:
{
  name: String,           // Display name
  email: String,          // Unique identifier
  password: String,       // Hashed
  isVerified: Boolean,    // OTP verified
  isOnline: Boolean,      // Real-time status
  lastSeen: Date,         // For "last seen at..."
  avatar: String          // URL to image
}

// Chat Model:
{
  isGroup: Boolean,       // Discriminator field
  members: [ObjectId],    // Who can access
  groupName: String,      // null for 1-on-1
  admin: ObjectId,        // null for 1-on-1
  lastMessage: ObjectId   // For chat list (performance)
}
// Why denormalize lastMessage? 
// Avoid join when showing chat list - O(1) vs O(N)

// Message Model:
{
  chatId: ObjectId,       // Which chat
  senderId: ObjectId,     // Who sent
  content: String,        // Text content
  type: Enum,             // text/image/file
  status: Enum,           // sent/delivered/seen
  seenBy: [ObjectId],     // Per-user tracking
  replyTo: ObjectId,     // Thread support
  fileUrl: String         // For media
}

// Call Model:
{
  callerId: ObjectId,     // Who called
  receiverId: ObjectId,   // Who received
  chatId: ObjectId,       // Related chat (optional)
  type: Enum,             // audio/video
  status: Enum,           // pending/ongoing/completed
  startedAt: Date,
  answeredAt: Date,       // For duration calculation
  endedAt: Date,
  duration: Number,       // Seconds (computed)
  endReason: String       // Why ended
}
```

### 9.2 Reference vs Embed

```typescript
// REFERENCE (we use this):
Message: { senderId: ObjectId }  → references User

// EMBED (we don't use this):
Message: { 
  sender: { 
    _id: ObjectId, 
    name: String, 
    avatar: String 
  } 
}

// Why reference?
// 1. User updates name → don't update all messages
// 2. Smaller document size (faster queries)
// 3. Use populate() when needed
```

---

## 10. Common Pitfalls & Solutions

### 10.1 Socket.IO Connection Issues

```typescript
// ❌ WRONG: Losing messages on reconnect
socket.on("connect", () => {
  // User disconnected for 5 minutes
  // Messages sent during that time are LOST
});

// ✅ RIGHT: Message persistence + sync
socket.on("connect", async () => {
  // Rejoin all chats
  for (const chatId of userChats) {
    socket.emit("join_chat", chatId);
  }
  
  // Fetch missed messages
  const lastSync = localStorage.get("lastSyncTime");
  const missedMessages = await fetch(`/api/messages/since/${lastSync}`);
  // Display missed messages
});
```

### 10.2 MongoDB Query Performance

```typescript
// ❌ WRONG: No index, full collection scan
Message.find({ chatId: someId });  // O(N)

// ✅ RIGHT: Indexed query
// Add index: messageSchema.index({ chatId: 1, createdAt: -1 })
Message.find({ chatId: someId }).sort({ createdAt: -1 });  // O(log N)

// ❌ WRONG: Large skip for pagination
.skip(10000).limit(20);  // Slow at deep pages

// ✅ RIGHT: Cursor-based pagination
Message.find({ 
  chatId, 
  createdAt: { $lt: lastMessageDate }  // Use cursor
}).limit(20);
```

### 10.3 Memory Leaks

```typescript
// ❌ WRONG: Event listener accumulation
socket.on("message", handler);  // Added every reconnect

// ✅ RIGHT: Clean up on disconnect
useEffect(() => {
  const handler = (msg) => {...};
  socket.on("message", handler);
  
  return () => {
    socket.off("message", handler);  // Cleanup
  };
}, []);

// Server-side cleanup:
socket.on("disconnect", () => {
  onlineUsers.delete(socket.userId);
  // End active calls
  for (const [callId, call] of activeCalls) {
    if (call.callerId === socket.userId || call.receiverId === socket.userId) {
      endCall(callId);
    }
  }
});
```

### 10.4 Race Conditions

```typescript
// ❌ WRONG: Double chat creation
const chat = await Chat.findOne({ members: [id1, id2] });
if (!chat) {
  // Another request might create it here!
  await Chat.create({ members: [id1, id2] });  // DUPLICATE!
}

// ✅ RIGHT: Unique index or atomic operation
// Add index: chatSchema.index({ members: 1 }, { unique: true })
// OR use findOneAndUpdate with upsert
await Chat.findOneAndUpdate(
  { members: { $all: [id1, id2], $size: 2 } },
  { $setOnInsert: { members: [id1, id2], isGroup: false } },
  { upsert: true, new: true }
);
```

---

## 📖 Summary

This architecture implements:

1. **Modular Design** - Each feature (auth, chat, message, call) is self-contained
2. **Service Layer** - Business logic separated from HTTP/Socket handling
3. **Real-time Scalability** - Socket.IO with room-based broadcasting
4. **WebRTC Integration** - P2P media with server-side signaling
5. **Security** - JWT auth, bcrypt hashing, input validation
6. **Database Optimization** - Proper indexing, reference patterns
7. **Production Ready** - Error handling, cleanup, connection management

**To build similar apps:**
- Copy the module structure (model → service → controller → route)
- Use the same auth pattern (JWT + middleware)
- Implement Socket.IO rooms for real-time features
- Follow the WebRTC signaling pattern for calls
- Apply the same MongoDB indexing strategy

---

*Written for engineers who want production-grade understanding*
