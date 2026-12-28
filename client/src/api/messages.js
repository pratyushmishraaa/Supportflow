import api from './axios';

export const getMessages = (orgId, ticketId) =>
  api.get(`/messages/tickets/${ticketId}/messages`, { params: { organizationId: orgId } });

export const sendMessage = (orgId, ticketId, body) =>
  api.post(`/messages/tickets/${ticketId}/messages`, { organizationId: orgId, ...body });
