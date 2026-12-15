import * as messageRepository from './message.repository.js';
import * as ticketRepository from '../tickets/ticket.repository.js';
import * as membershipRepository from '../memberships/membership.repository.js';
import { ROLES, MESSAGE_TYPE } from '../../config/constants.js';
import ApiError from '../../utils/ApiError.js';
import { enqueueNotification } from '../../queues/notification.queue.js';
import { getIO } from '../../sockets/socket.js';
import { emitTicketEvent } from '../../sockets/handlers/ticket.handler.js';

export const addMessage = async (orgId, user, ticketId, { content, messageType }) => {
  const ticket = await ticketRepository.findById(orgId, ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  // Customers can only send public messages
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });
  if (membership?.role === ROLES.CUSTOMER) {
    if (messageType === MESSAGE_TYPE.INTERNAL) {
      throw new ApiError(403, 'Customers cannot send internal notes');
    }
    // Customers can only message their own tickets
    if (ticket.customerId.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Access denied');
    }
  }

  const message = await messageRepository.create({
    organizationId: orgId,
    ticketId,
    senderId: user._id,
    messageType: messageType ?? MESSAGE_TYPE.PUBLIC,
    content,
  });

  // Update ticket's updatedAt
  await ticketRepository.updateById(orgId, ticketId, { updatedAt: new Date() });

  // Emit real-time event (only public messages sent to customer rooms)
  try {
    emitTicketEvent(getIO(), ticketId, 'message:new', message);
  } catch { /* socket may not be ready */ }

  // Notify relevant users
  await enqueueNotification({
    type: 'message_new',
    ticketId: ticketId.toString(),
    senderId: user._id.toString(),
    messageType: message.messageType,
  });

  return message;
};

export const getMessages = async (orgId, user, ticketId) => {
  const ticket = await ticketRepository.findById(orgId, ticketId);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  const membership = await membershipRepository.findOne({ organizationId: orgId, userId: user._id });

  // Customers see only public messages; agents/admins see all
  const filter = membership?.role === ROLES.CUSTOMER
    ? { messageType: MESSAGE_TYPE.PUBLIC }
    : {};

  // Also restrict customers to their own tickets
  if (membership?.role === ROLES.CUSTOMER && ticket.customerId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Access denied');
  }

  return messageRepository.findByTicket(ticketId, filter);
};
