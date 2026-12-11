import Invitation from '../../models/Invitation.js';

export const create = (data) => Invitation.create(data);

export const findByToken = (token) => Invitation.findOne({ token });

export const findByEmail = (email, orgId) =>
  Invitation.findOne({ email, organizationId: orgId, status: 'pending' });

export const updateByToken = (token, update) =>
  Invitation.findOneAndUpdate({ token }, update, { new: true });
