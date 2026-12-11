import Ticket from '../../models/Ticket.js';

export const create = (data) => Ticket.create(data);

export const findById = (orgId, ticketId) =>
  Ticket.findOne({ _id: ticketId, organizationId: orgId });

export const findMany = (query, page, limit) =>
  Ticket.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('customerId', 'name email')
    .populate('assignedAgentId', 'name email');

export const count = (query) => Ticket.countDocuments(query);

export const updateById = (orgId, ticketId, update) =>
  Ticket.findOneAndUpdate(
    { _id: ticketId, organizationId: orgId },
    update,
    { new: true }
  );
