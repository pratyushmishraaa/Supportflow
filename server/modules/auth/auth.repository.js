import User from '../../models/User.js';

export const findByEmail = (email) => User.findOne({ email });

export const findById = (id) => User.findById(id);

export const findByResetToken = (tokenHash) =>
  User.findOne({ passwordResetToken: tokenHash, passwordResetExpires: { $gt: new Date() } });

export const createUser = (data) => User.create(data);

export const updateUser = (id, update) =>
  User.findByIdAndUpdate(id, update, { new: true });
