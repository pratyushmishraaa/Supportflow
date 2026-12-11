import { Queue } from 'bullmq';
import redisClient from '../config/redis.js';

const connection = redisClient;

export const emailQueue = new Queue('email', { connection });

export const enqueueEmail = (jobName, data, opts = {}) => {
  return emailQueue.add(jobName, data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    ...opts,
  });
};
