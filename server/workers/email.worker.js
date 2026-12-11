import { Worker } from 'bullmq';
import redisClient from '../config/redis.js';
import logger from '../utils/logger.js';

// TODO: Integrate email provider (Resend / SendGrid / Nodemailer)
const processEmail = async (job) => {
  logger.info({ jobName: job.name, data: job.data }, 'Processing email job');

  switch (job.name) {
    case 'email:ticket_created':
      // TODO: Send ticket confirmation to customer
      break;
    case 'email:ticket_assigned':
      // TODO: Notify assigned agent
      break;
    case 'email:invitation':
      // TODO: Send invitation link
      break;
    case 'email:password_reset':
      // TODO: Send password reset link
      break;
    default:
      logger.warn({ jobName: job.name }, 'Unknown email job type');
  }
};

export const startEmailWorker = () => {
  const worker = new Worker('email', processEmail, { connection: redisClient });

  worker.on('completed', (job) => logger.info({ jobId: job.id }, 'Email job completed'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, 'Email job failed'));

  return worker;
};
