import app from './app';
import http from 'http';
import { initSocketServer } from './socket/socket.server';

const PORT = process.env.PORT || 5050;

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.IO
initSocketServer(httpServer);

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
