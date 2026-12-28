import { z } from 'zod';
import { TICKET_STATUS, TICKET_PRIORITY } from '../../config/constants.js';

export const createTicketSchema = z.object({
  subject: z.string().min(3).max(255).trim(),
  description: z.string().min(10).max(10000).trim(),
  priority: z.enum(Object.values(TICKET_PRIORITY)).default(TICKET_PRIORITY.MEDIUM),
  categoryId: z.string().optional().nullable(),
  tags: z.array(z.string().max(50)).max(10).optional(),
  // Agents/admins can open a ticket on behalf of a customer by supplying their userId
  customerId: z.string().optional(),
});

export const updateTicketSchema = z.object({
  subject: z.string().min(3).max(255).trim().optional(),
  description: z.string().min(10).max(10000).trim().optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
});

export const changeStatusSchema = z.object({
  status: z.enum(Object.values(TICKET_STATUS)),
});

export const changePrioritySchema = z.object({
  priority: z.enum(Object.values(TICKET_PRIORITY)),
});

export const assignTicketSchema = z.object({
  agentId: z.string().min(1, 'Agent ID is required'),
});

export const listTicketsQuerySchema = z.object({
  organizationId: z.string().optional(), // resolved by tenantGuard from route param; accepted but not required here
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  status: z.enum(Object.values(TICKET_STATUS)).optional(),
  priority: z.enum(Object.values(TICKET_PRIORITY)).optional(),
  agentId: z.string().optional(),
  customerId: z.string().optional(),
  search: z.string().max(100).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});
