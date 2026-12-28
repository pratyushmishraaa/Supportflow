import logger from '../utils/logger.js';

// SLA jobs are logged and dropped until a queue backend is configured
export const enqueueSlaCheck = (data) => {
  logger.info({ data }, 'SLA check job skipped (no queue backend configured)');
  return Promise.resolve();
};
