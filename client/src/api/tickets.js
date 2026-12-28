import api from './axios';

export const listTickets = (orgId, params) =>
  api.get(`/tickets`, { params: { organizationId: orgId, ...params } });

export const getTicket = (orgId, ticketId) =>
  api.get(`/tickets/${ticketId}`, { params: { organizationId: orgId } });

export const createTicket = (orgId, body) =>
  api.post(`/tickets`, { organizationId: orgId, ...body });

export const updateTicket = (orgId, ticketId, body) =>
  api.patch(`/tickets/${ticketId}`, { organizationId: orgId, ...body });

export const assignTicket = (orgId, ticketId, agentId) =>
  api.patch(`/tickets/${ticketId}/assign`, { organizationId: orgId, agentId });

export const changeStatus = (orgId, ticketId, status) =>
  api.patch(`/tickets/${ticketId}/status`, { organizationId: orgId, status });

export const changePriority = (orgId, ticketId, priority) =>
  api.patch(`/tickets/${ticketId}/priority`, { organizationId: orgId, priority });
