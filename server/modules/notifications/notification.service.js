import * as notificationRepository from './notification.repository.js';
import { getIO } from '../../sockets/socket.js';
import { emitNotification } from '../../sockets/handlers/notification.handler.js';

export const list = async (userId, query) => {
  const filter = {};
  if (query.unread === 'true') filter.readAt = null;
  return notificationRepository.findByUser(userId, filter);
};

export const markAsRead = async (userId, notificationId) => {
  return notificationRepository.markRead(userId, notificationId);
};

export const markAllAsRead = async (userId) => {
  return notificationRepository.markAllRead(userId);
};

export const create = async (data) => {
  const notification = await notificationRepository.create(data);

  // Push real-time notification to user's personal room
  try {
    emitNotification(getIO(), data.userId.toString(), notification);
  } catch { /* socket may not be ready */ }

  return notification;
};
