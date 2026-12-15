import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import validate from '../../middlewares/validate.js';
import {
  createTicketSchema,
  updateTicketSchema,
  changeStatusSchema,
  changePrioritySchema,
  assignTicketSchema,
  listTicketsQuerySchema,
} from './ticket.validation.js';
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

router.post('/', authenticate, tenantGuard, validate(createTicketSchema), createTicket);
router.get('/', authenticate, tenantGuard, validate(listTicketsQuerySchema, 'query'), listTickets);
router.get('/:ticketId', authenticate, tenantGuard, getTicket);
router.patch('/:ticketId', authenticate, tenantGuard, validate(updateTicketSchema), updateTicket);
router.patch('/:ticketId/assign', authenticate, tenantGuard, validate(assignTicketSchema), assignTicket);
router.patch('/:ticketId/status', authenticate, tenantGuard, validate(changeStatusSchema), changeStatus);
router.patch('/:ticketId/priority', authenticate, tenantGuard, validate(changePrioritySchema), changePriority);

export default router;
