import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/tokenUtils.js';
import logger from '../utils/logger.js';
import { registerTicketHandlers } from './handlers/ticket.handler.js';
import { registerNotificationHandlers } from './handlers/notification.handler.js';

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, credentials: true },
  });

  // Authentication middleware for Socket.IO connections
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('No token'));
      const payload = verifyAccessToken(token);
      socket.userId = payload.userId;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    logger.info({ userId: socket.userId }, 'Socket connected');

    // Auto-join personal room for direct notifications
    socket.join(`user:${socket.userId}`);

    registerTicketHandlers(io, socket);
    registerNotificationHandlers(io, socket);

    socket.on('disconnect', () => {
      logger.info({ userId: socket.userId }, 'Socket disconnected');
    });
  });

  return io;
};

// Use this to emit events from services/workers
export const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
};
