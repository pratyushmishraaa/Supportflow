import { Worker } from 'bullmq';
import redisClient from '../config/redis.js';
import logger from '../utils/logger.js';

const processSla = async (job) => {
  logger.info({ jobName: job.name, data: job.data }, 'Processing SLA job');

  switch (job.name) {
    case 'sla:check':
      // TODO: Find tickets approaching or past deadline, emit warnings, escalate breached tickets (idempotent)
      break;
    case 'sla:escalate':
      // TODO: Escalate breached ticket (notify admin, update priority)
      break;
    default:
      logger.warn({ jobName: job.name }, 'Unknown SLA job type');
  }
};

export const startSlaWorker = () => {
  const worker = new Worker('sla', processSla, { connection: redisClient });

  worker.on('completed', (job) => logger.info({ jobId: job.id }, 'SLA job completed'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'SLA job failed'));

  return worker;
};
