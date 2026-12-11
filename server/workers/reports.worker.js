import { Worker } from 'bullmq';
import redisClient from '../config/redis.js';
import logger from '../utils/logger.js';

const processReport = async (job) => {
  logger.info({ jobName: job.name, data: job.data }, 'Processing report job');
  // TODO: Run analytics aggregations and generate CSV / store result
};

export const startReportsWorker = () => {
  const worker = new Worker('reports', processReport, { connection: redisClient });

  worker.on('completed', (job) => logger.info({ jobId: job.id }, 'Report job completed'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'Report job failed'));

  return worker;
};
