import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import { acceptInvitation } from './membership.controller.js';

const router = Router();

// Accept an invitation via token
router.post('/accept', authenticate, acceptInvitation);

export default router;
