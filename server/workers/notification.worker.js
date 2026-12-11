import { Worker } from 'bullmq';
import redisClient from '../config/redis.js';
import logger from '../utils/logger.js';

const processNotification = async (job) => {
  logger.info({ jobName: job.name, data: job.data }, 'Processing notification job');
  // TODO: Create Notification document and emit Socket.IO notification:new event
};

export const startNotificationWorker = () => {
  const worker = new Worker('notifications', processNotification, { connection: redisClient });

  worker.on('completed', (job) => logger.info({ jobId: job.id }, 'Notification job completed'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'Notification job failed'));

  return worker;
};
