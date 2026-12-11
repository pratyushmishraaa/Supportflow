import * as notificationService from './notification.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const listNotifications = async (req, res, next) => {
  try {
    const data = await notificationService.list(req.user._id, req.query);
    sendResponse(res, 200, 'Notifications fetched', data);
  } catch (err) { next(err); }
};

export const markAsRead = async (req, res, next) => {
  try {
    await notificationService.markAsRead(req.user._id, req.params.notificationId);
    sendResponse(res, 200, 'Notification marked as read');
  } catch (err) { next(err); }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user._id);
    sendResponse(res, 200, 'All notifications marked as read');
  } catch (err) { next(err); }
};
