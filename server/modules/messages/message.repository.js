import Message from '../../models/Message.js';

export const create = (data) => Message.create(data);

export const findByTicket = (ticketId, filter = {}) =>
  Message.find({ ticketId, ...filter })
    .sort({ createdAt: 1 })
    .populate('senderId', 'name email avatarUrl');
