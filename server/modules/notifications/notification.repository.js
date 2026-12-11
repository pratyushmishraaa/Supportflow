import Notification from '../../models/Notification.js';

export const create = (data) => Notification.create(data);

export const findByUser = (userId, filter = {}) =>
  Notification.find({ userId, ...filter }).sort({ createdAt: -1 });

export const markRead = (userId, notificationId) =>
  Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { readAt: new Date() },
    { new: true }
  );

export const markAllRead = (userId) =>
  Notification.updateMany({ userId, readAt: null }, { readAt: new Date() });
