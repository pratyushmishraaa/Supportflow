import Membership from '../../models/Membership.js';
import { MEMBERSHIP_STATUS } from '../../config/constants.js';
import logger from '../../utils/logger.js';

/**
 * Registers ticket-related Socket.IO event handlers for a connected socket.
 * @param {import('socket.io').Server} io
 * @param {import('socket.io').Socket} socket
 */
export const registerTicketHandlers = (io, socket) => {
  // Client joins a ticket room to receive real-time updates for that ticket
  socket.on('ticket:join', async ({ ticketId, orgId }) => {
    try {
      // Verify user is a member of the org before allowing room join
      const membership = await Membership.findOne({
        organizationId: orgId,
        userId: socket.userId,
        status: MEMBERSHIP_STATUS.ACTIVE,
      });

      if (!membership) {
        socket.emit('error', { message: 'Not authorized to join this ticket room' });
        return;
      }

      socket.join(`ticket:${ticketId}`);
      logger.info({ userId: socket.userId, ticketId }, 'Joined ticket room');
    } catch (err) {
      logger.error({ err }, 'ticket:join error');
    }
  });

  // Client leaves a ticket room
  socket.on('ticket:leave', ({ ticketId }) => {
    socket.leave(`ticket:${ticketId}`);
    logger.info({ userId: socket.userId, ticketId }, 'Left ticket room');
  });
};

/**
 * Emits a ticket event to all users in a ticket room.
 * Called from services after ticket mutations.
 */
export const emitTicketEvent = (io, ticketId, event, data) => {
  io.to(`ticket:${ticketId}`).emit(event, data);
};

/**
 * Emits a ticket event to all users in an org room.
 */
export const emitOrgTicketEvent = (io, orgId, event, data) => {
  io.to(`organization:${orgId}`).emit(event, data);
};
