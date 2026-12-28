import api from './axios';

export const getOverview = (orgId) =>
  api.get('/analytics/overview', { params: { organizationId: orgId } });

export const getTicketStats = (orgId) =>
  api.get('/analytics/tickets', { params: { organizationId: orgId } });

export const getAgentStats = (orgId) =>
  api.get('/analytics/agents', { params: { organizationId: orgId } });

export const getSlaStats = (orgId) =>
  api.get('/analytics/sla', { params: { organizationId: orgId } });
