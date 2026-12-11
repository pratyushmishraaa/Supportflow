import { Queue } from 'bullmq';
import redisClient from '../config/redis.js';

export const notificationQueue = new Queue('notifications', { connection: redisClient });

export const enqueueNotification = (data, opts = {}) => {
  return notificationQueue.add('notification:send', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 3000 },
    ...opts,
  });
};
