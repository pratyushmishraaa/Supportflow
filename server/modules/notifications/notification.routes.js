import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import { listNotifications, markAsRead, markAllAsRead } from './notification.controller.js';

const router = Router();

router.get('/', authenticate, listNotifications);
router.patch('/:notificationId/read', authenticate, markAsRead);
router.patch('/read-all', authenticate, markAllAsRead);

export default router;
