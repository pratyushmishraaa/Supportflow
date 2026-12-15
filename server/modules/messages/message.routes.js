import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import validate from '../../middlewares/validate.js';
import { addMessageSchema } from './message.validation.js';
import { addMessage, getMessages } from './message.controller.js';

const router = Router();

router.post('/tickets/:ticketId/messages', authenticate, tenantGuard, validate(addMessageSchema), addMessage);
router.get('/tickets/:ticketId/messages', authenticate, tenantGuard, getMessages);

export default router;
