import api from './axios';

export const login = (body) => api.post('/auth/login', body);
export const register = (body) => api.post('/auth/register', body);
export const logout = (refreshToken) => api.post('/auth/logout', { refreshToken });
export const getMe = () => api.get('/auth/me');
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (body) => api.post('/auth/reset-password', body);
