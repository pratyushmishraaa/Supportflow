import api from './axios';

export const listSlaPolicies = (orgId) => api.get(`/sla/${orgId}/policies`);
export const upsertSlaPolicy = (orgId, body) => api.put(`/sla/${orgId}/policies`, body);
