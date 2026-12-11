import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from '../middlewares/errorHandler.js';
import apiRouter from '../routes/router.js';

const app = express();

// Security & parsing
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// API routes
app.use('/api/v1', apiRouter);

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;
