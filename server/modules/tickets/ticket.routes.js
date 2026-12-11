import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import {
  createTicket,
  listTickets,
  getTicket,
  updateTicket,
  assignTicket,
  changeStatus,
  changePriority,
} from './ticket.controller.js';

const router = Router();

// All ticket routes require authentication
// orgId comes from query param or body for tenant guard
router.post('/', authenticate, tenantGuard, createTicket);
router.get('/', authenticate, tenantGuard, listTickets);
router.get('/:ticketId', authenticate, tenantGuard, getTicket);
router.patch('/:ticketId', authenticate, tenantGuard, updateTicket);
router.patch('/:ticketId/assign', authenticate, tenantGuard, assignTicket);
router.patch('/:ticketId/status', authenticate, tenantGuard, changeStatus);
router.patch('/:ticketId/priority', authenticate, tenantGuard, changePriority);

export default router;
