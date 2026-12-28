/**
 * Entry point.
 *
 * Run with:  node --env-file=env/.env index.js
 * Or via:    npm run dev  (nodemon --env-file=env/.env index.js)
 */

import http from 'http';
import app from './src/app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './sockets/socket.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initSocket(server);

const start = async () => {
  await connectDB();

  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV ?? 'development'}]`);
  });
};

start().catch((err) => {
  logger.error(err, 'Failed to start server');
  process.exit(1);
});
