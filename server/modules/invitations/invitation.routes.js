import { Router } from 'express';
import { validateInvitationToken } from './invitation.controller.js';

const router = Router();

// Public route — validate token before showing accept form
router.get('/validate/:token', validateInvitationToken);

export default router;
