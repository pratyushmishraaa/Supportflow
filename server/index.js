import 'dotenv/config';
import http from 'http';
import app from './src/app.js';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { initSocket } from './sockets/socket.js';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

initSocket(server);

const start = async () => {
  await connectDB();
  await connectRedis();
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start();
