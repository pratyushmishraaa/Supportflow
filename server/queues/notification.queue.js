import logger from '../utils/logger.js';

// Notification jobs are logged and dropped until a queue backend is configured
export const enqueueNotification = (data) => {
  logger.info({ data }, 'Notification job skipped (no queue backend configured)');
  return Promise.resolve();
};
