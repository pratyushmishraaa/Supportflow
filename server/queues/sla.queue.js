import { Queue } from 'bullmq';
import redisClient from '../config/redis.js';

export const slaQueue = new Queue('sla', { connection: redisClient });

export const enqueueSlaCheck = (data, opts = {}) => {
  return slaQueue.add('sla:check', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 10000 },
    ...opts,
  });
};
