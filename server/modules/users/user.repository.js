import User from '../../models/User.js';

export const findById = (id) => User.findById(id).select('-passwordHash');

export const updateById = (id, data) =>
  User.findByIdAndUpdate(id, data, { new: true }).select('-passwordHash');
