import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import { getProfile, updateProfile } from './user.controller.js';

const router = Router();

router.get('/profile', authenticate, getProfile);
router.patch('/profile', authenticate, updateProfile);

export default router;
