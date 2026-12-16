/**
 * Entry point.
 * We use --env-file flag (Node 20.6+) or a preload approach.
 * Since our .env lives in /env/.env (non-standard path), we use a
 * synchronous dotenv load via the Node --require workaround in the
 * npm start script, so all process.env values are set before any
 * ES module is evaluated.
 *
 * Run with:  node --env-file=env/.env index.js
 * Or via:    npm run dev  (nodemon --env-file=env/.env index.js)
 */

import http from 'http';
import app from './src/app.js';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { initSocket } from './sockets/socket.js';
import { startEmailWorker } from './workers/email.worker.js';
import { startSlaWorker } from './workers/sla.worker.js';
import { startNotificationWorker } from './workers/notification.worker.js';
import { startReportsWorker } from './workers/reports.worker.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initSocket(server);

const start = async () => {
  await connectDB();
  await connectRedis();

  startEmailWorker();
  startSlaWorker();
  startNotificationWorker();
  startReportsWorker();
  logger.info('Background workers started');

  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV ?? 'development'}]`);
  });
};

start().catch((err) => {
  logger.error(err, 'Failed to start server');
  process.exit(1);
});
