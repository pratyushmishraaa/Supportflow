import { Router } from 'express';
import { authLimiter } from '../../middlewares/rateLimiter.js';
import {
  register,
  login,
  logout,
  refreshSession,
  forgotPassword,
  resetPassword,
  getMe,
} from './auth.controller.js';
import authenticate from '../../middlewares/authenticate.js';

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', authenticate, logout);
router.post('/refresh', refreshSession);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);
router.get('/me', authenticate, getMe);

export default router;
