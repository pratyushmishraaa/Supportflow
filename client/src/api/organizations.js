import api from './axios';

export const listOrganizations = () => api.get('/organizations/mine');
export const createOrganization = (body) => api.post('/organizations', body);
export const getOrganization = (orgId) => api.get(`/organizations/${orgId}`);
export const updateOrganization = (orgId, body) => api.patch(`/organizations/${orgId}`, body);
export const listMembers = (orgId) => api.get(`/organizations/${orgId}/members`);
export const inviteMember = (orgId, body) => api.post(`/organizations/${orgId}/invitations`, body);
export const removeMember = (orgId, userId) => api.delete(`/organizations/${orgId}/members/${userId}`);
