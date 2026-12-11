import Membership from '../../models/Membership.js';

export const create = (data) => Membership.create(data);

export const findOne = (query) => Membership.findOne(query);

export const updateOne = (query, update) =>
  Membership.findOneAndUpdate(query, update, { new: true });
