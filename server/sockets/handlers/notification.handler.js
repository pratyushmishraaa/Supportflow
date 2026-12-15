import logger from '../../utils/logger.js';

/**
 * Registers notification-related Socket.IO event handlers.
 * @param {import('socket.io').Server} io
 * @param {import('socket.io').Socket} socket
 */
export const registerNotificationHandlers = (io, socket) => {
  // Client joins their personal notification room (auto-joined on connect,
  // but exposed here if the client needs to explicitly re-join after reconnect)
  socket.on('notification:join', () => {
    socket.join(`user:${socket.userId}`);
    logger.info({ userId: socket.userId }, 'Joined notification room');
  });
};

/**
 * Pushes a real-time notification to a specific user.
 * Called from notification service / worker after creating a Notification document.
 */
export const emitNotification = (io, userId, notification) => {
  io.to(`user:${userId}`).emit('notification:new', notification);
};

/**
 * Pushes an SLA warning to a specific user.
 */
export const emitSlaWarning = (io, userId, data) => {
  io.to(`user:${userId}`).emit('sla:warning', data);
};
