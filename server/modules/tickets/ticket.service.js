import * as ticketRepository from './ticket.repository.js';
import * as orgRepository from '../organizations/organization.repository.js';
import * as membershipRepository from '../memberships/membership.repository.js';
import { calculateDeadlines } from '../sla/sla.service.js';
import { ROLES, TICKET_STATUS, TICKET_PRIORITY, MEMBERSHIP_STATUS, PAGINATION } from '../../config/constants.js';
import ApiError from '../../utils/ApiError.js';
import { audit } from '../../utils/auditLogger.js';
import { enqueueNotification } from '../../queues/notification.queue.js';
import { enqueueEmail } from '../../queues/email.queue.js';
import { getIO } from '../../sockets/socket.js';
import { emitOrgTicketEvent } from '../../sockets/handlers/ticket.handler.js';

export const createTicket = async (orgId, creator, body) => {
  // Resolve who the customer is:
  // - Agents/admins may supply body.customerId to open a ticket on behalf of a customer
  // - Everyone else (customers) are always the customer themselves
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: creator._id });
  const isStaff = membership && [ROLES.ORG_ADMIN, ROLES.AGENT, ROLES.SUPER_ADMIN].includes(membership.role);

  const customerId = isStaff && body.customerId ? body.customerId : creator._id;

  // Atomically increment ticket counter for unique ticketNumber per org
  const org = await orgRepository.incrementTicketCounter(orgId);
  if (!org) throw new ApiError(404, 'Organization not found');

  // Calculate SLA deadlines if policy exists
  let sla = {};
  try {
    const deadlines = await calculateDeadlines(orgId, body.priority ?? TICKET_PRIORITY.MEDIUM, new Date());
    sla = deadlines;
  } catch {
    // SLA not configured — proceed without deadlines
  }

  const ticket = await ticketRepository.create({
    organizationId: orgId,
    ticketNumber: org.ticketCounter,
    subject: body.subject,
    description: body.description,
    priority: body.priority ?? TICKET_PRIORITY.MEDIUM,
    categoryId: body.categoryId ?? null,
    tags: body.tags ?? [],
    customerId,
    status: TICKET_STATUS.OPEN,
    sla,
  });

  await audit({
    organizationId: orgId,
    actorId: creator._id,
    entityType: 'ticket',
    entityId: ticket._id,
    action: 'created',
    metadata: { ticketNumber: ticket.ticketNumber, subject: ticket.subject },
  });

  await enqueueEmail('email:ticket_created', {
    ticketId: ticket._id.toString(),
    customerId: customerId.toString(),
  });

  try {
    emitOrgTicketEvent(getIO(), orgId, 'ticket:created', ticket);
  } catch { /* socket may not be ready in tests */ }

  return ticket;
};

export const listTickets = async (orgId, user, query) => {
  const page = Math.max(1, parseInt(query.page) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);

  const filter = { organizationId: orgId };

  // Customers see only their own tickets
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });
  if (membership?.role === ROLES.CUSTOMER) {
    filter.customerId = user._id;
  }

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.agentId) filter.assignedAgentId = query.agentId;
  if (query.customerId && membership?.role !== ROLES.CUSTOMER) filter.customerId = query.customerId;

  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }

  if (query.search) {
    const searchNum = parseInt(query.search);
    filter.$or = [
      { subject: { $regex: query.search, $options: 'i' } },
      ...(isNaN(searchNum) ? [] : [{ ticketNumber: searchNum }]),
    ];
  }

  const [data, total] = await Promise.all([
    ticketRepository.findMany(filter, page, limit),
    ticketRepository.count(filter),
  ]);

  return { data, total };
};

export const getTicket = async (orgId, user, ticketId) => {
  const ticket = await ticketRepository.findById(orgId, ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  // Customers can only view their own tickets
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });
  if (membership?.role === ROLES.CUSTOMER && ticket.customerId._id.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Access denied');
  }

  return ticket;
};

export const updateTicket = async (orgId, user, ticketId, body) => {
  const ticket = await ticketRepository.findById(orgId, ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  // Customers can only edit their own tickets
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });
  if (membership?.role === ROLES.CUSTOMER && ticket.customerId._id.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Access denied');
  }

  const updated = await ticketRepository.updateById(orgId, ticketId, body);

  await audit({
    organizationId: orgId,
    actorId: user._id,
    entityType: 'ticket',
    entityId: ticket._id,
    action: 'updated',
    metadata: body,
  });

  return updated;
};

export const assignTicket = async (orgId, user, ticketId, agentId) => {
  // Only agents and admins can assign tickets
  const callerMembership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });
  if (!callerMembership || ![ROLES.AGENT, ROLES.ORG_ADMIN, ROLES.SUPER_ADMIN].includes(callerMembership.role)) {
    throw new ApiError(403, 'Only agents and admins can assign tickets');
  }

  // Verify target agent is an active org member with agent/admin role
  const agentMembership = await membershipRepository.findOne({
    organizationId: orgId,
    userId: agentId,
    status: MEMBERSHIP_STATUS.ACTIVE,
  });

  if (!agentMembership || ![ROLES.AGENT, ROLES.ORG_ADMIN].includes(agentMembership.role)) {
    throw new ApiError(400, 'Assignee must be an active agent or admin in this organization');
  }

  const ticket = await ticketRepository.findById(orgId, ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  const updated = await ticketRepository.updateById(orgId, ticketId, {
    assignedAgentId: agentId,
    $push: {
      history: {
        field: 'assignedAgentId',
        oldValue: ticket.assignedAgentId,
        newValue: agentId,
        changedBy: user._id,
      },
    },
  });

  await audit({
    organizationId: orgId,
    actorId: user._id,
    entityType: 'ticket',
    entityId: ticket._id,
    action: 'assigned',
    metadata: { agentId },
  });

  await enqueueNotification({ type: 'ticket_assigned', ticketId: ticketId.toString(), agentId: agentId.toString() });
  await enqueueEmail('email:ticket_assigned', { ticketId: ticketId.toString(), agentId: agentId.toString() });

  try {
    emitOrgTicketEvent(getIO(), orgId, 'ticket:assigned', updated);
  } catch { /* socket may not be ready */ }

  return updated;
};

export const changeStatus = async (orgId, user, ticketId, status) => {
  const ticket = await ticketRepository.findById(orgId, ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  // Customers can only close/reopen their own tickets; agents/admins can do anything
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });
  if (membership?.role === ROLES.CUSTOMER) {
    if (ticket.customerId._id.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Access denied');
    }
    // Customers can only set status to closed (if org allows reopens) or open
    if (![TICKET_STATUS.OPEN, TICKET_STATUS.CLOSED].includes(status)) {
      throw new ApiError(403, 'Customers can only open or close their tickets');
    }
  }

  const resolvedAt = status === TICKET_STATUS.RESOLVED ? new Date() : ticket.sla?.resolvedAt ?? null;

  const updated = await ticketRepository.updateById(orgId, ticketId, {
    status,
    'sla.resolvedAt': resolvedAt,
    $push: {
      history: {
        field: 'status',
        oldValue: ticket.status,
        newValue: status,
        changedBy: user._id,
      },
    },
  });

  await audit({
    organizationId: orgId,
    actorId: user._id,
    entityType: 'ticket',
    entityId: ticket._id,
    action: 'status_changed',
    metadata: { from: ticket.status, to: status },
  });

  try {
    emitOrgTicketEvent(getIO(), orgId, 'ticket:updated', updated);
  } catch { /* socket may not be ready */ }

  return updated;
};

export const changePriority = async (orgId, user, ticketId, priority) => {
  // Only agents and admins can change priority
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });
  if (!membership || ![ROLES.AGENT, ROLES.ORG_ADMIN, ROLES.SUPER_ADMIN].includes(membership.role)) {
    throw new ApiError(403, 'Only agents and admins can change ticket priority');
  }

  const ticket = await ticketRepository.findById(orgId, ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  const updated = await ticketRepository.updateById(orgId, ticketId, {
    priority,
    $push: {
      history: {
        field: 'priority',
        oldValue: ticket.priority,
        newValue: priority,
        changedBy: user._id,
      },
    },
  });

  await audit({
    organizationId: orgId,
    actorId: user._id,
    entityType: 'ticket',
    entityId: ticket._id,
    action: 'priority_changed',
    metadata: { from: ticket.priority, to: priority },
  });

  return updated;
};
