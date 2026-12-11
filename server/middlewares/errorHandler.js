import logger from '../utils/logger.js';
import ApiError from '../utils/ApiError.js';

/**
 * Centralized error handler. Must be registered as the last middleware in app.js.
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const message = err instanceof ApiError ? err.message : 'Internal server error';

  if (statusCode >= 500) {
    logger.error({ err, url: req.originalUrl, method: req.method }, 'Unhandled error');
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
