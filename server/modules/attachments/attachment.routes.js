import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import upload from '../../middlewares/upload.js';
import { uploadAttachment } from './attachment.controller.js';

const router = Router();

router.post('/tickets/:ticketId/attachments', authenticate, tenantGuard, upload.single('file'), uploadAttachment);

export default router;
