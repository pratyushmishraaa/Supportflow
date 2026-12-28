import logger from '../utils/logger.js';

// Report jobs are logged and dropped until a queue backend is configured
export const enqueueReport = (data) => {
  logger.info({ data }, 'Report job skipped (no queue backend configured)');
  return Promise.resolve();
};
