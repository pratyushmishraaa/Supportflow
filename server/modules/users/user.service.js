import * as userRepository from './user.repository.js';
import ApiError from '../../utils/ApiError.js';

export const updateProfile = async (userId, data) => {
  // Only allow safe fields
  const allowed = {};
  if (data.name !== undefined) allowed.name = data.name;
  if (data.avatarUrl !== undefined) allowed.avatarUrl = data.avatarUrl;
  if (data.notificationPreferences !== undefined) {
    allowed.notificationPreferences = data.notificationPreferences;
  }

  if (Object.keys(allowed).length === 0) {
    throw new ApiError(400, 'No valid fields to update');
  }

  const user = await userRepository.updateById(userId, allowed);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};
