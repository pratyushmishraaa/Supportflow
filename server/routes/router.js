import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import userRoutes from '../modules/users/user.routes.js';
import organizationRoutes from '../modules/organizations/organization.routes.js';
import membershipRoutes from '../modules/memberships/membership.routes.js';
import invitationRoutes from '../modules/invitations/invitation.routes.js';
import ticketRoutes from '../modules/tickets/ticket.routes.js';
import messageRoutes from '../modules/messages/message.routes.js';
import attachmentRoutes from '../modules/attachments/attachment.routes.js';
import notificationRoutes from '../modules/notifications/notification.routes.js';
import analyticsRoutes from '../modules/analytics/analytics.routes.js';
import slaRoutes from '../modules/sla/sla.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/organizations', organizationRoutes);
router.use('/memberships', membershipRoutes);
router.use('/invitations', invitationRoutes);
router.use('/tickets', ticketRoutes);
router.use('/messages', messageRoutes);
router.use('/attachments', attachmentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/sla', slaRoutes);

export default router;
