import * as userService from './user.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const getProfile = async (req, res, next) => {
  try {
    sendResponse(res, 200, 'Profile fetched', req.user);
  } catch (err) { next(err); }
};

export const updateProfile = async (req, res, next) => {
  try {
    const data = await userService.updateProfile(req.user._id, req.body);
    sendResponse(res, 200, 'Profile updated', data);
  } catch (err) { next(err); }
};
