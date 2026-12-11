import { Queue } from 'bullmq';
import redisClient from '../config/redis.js';

export const reportsQueue = new Queue('reports', { connection: redisClient });

export const enqueueReport = (data, opts = {}) => {
  return reportsQueue.add('report:generate', data, {
    attempts: 2,
    backoff: { type: 'fixed', delay: 5000 },
    ...opts,
  });
};
