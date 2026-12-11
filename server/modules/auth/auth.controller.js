import * as authService from './auth.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const register = async (req, res, next) => {
  try {
    const data = await authService.register(req.body);
    sendResponse(res, 201, 'Registration successful', data);
  } catch (err) { next(err); }
};

export const login = async (req, res, next) => {
  try {
    const data = await authService.login(req.body);
    sendResponse(res, 200, 'Login successful', data);
  } catch (err) { next(err); }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user._id, req.body.refreshToken);
    sendResponse(res, 200, 'Logged out successfully');
  } catch (err) { next(err); }
};

export const refreshSession = async (req, res, next) => {
  try {
    const data = await authService.refreshSession(req.body.refreshToken);
    sendResponse(res, 200, 'Token refreshed', data);
  } catch (err) { next(err); }
};

export const forgotPassword = async (req, res, next) => {
  try {
    await authService.forgotPassword(req.body.email);
    sendResponse(res, 200, 'If that email exists, a reset link has been sent');
  } catch (err) { next(err); }
};

export const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPassword(req.body);
    sendResponse(res, 200, 'Password reset successful');
  } catch (err) { next(err); }
};

export const getMe = async (req, res, next) => {
  try {
    sendResponse(res, 200, 'Current user', req.user);
  } catch (err) { next(err); }
};
