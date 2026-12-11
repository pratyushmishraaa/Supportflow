import Organization from '../../models/Organization.js';
import Membership from '../../models/Membership.js';

export const create = (data) => Organization.create(data);

export const findById = (id) => Organization.findById(id);

export const findBySlug = (slug) => Organization.findOne({ slug });

export const updateById = (id, data) =>
  Organization.findByIdAndUpdate(id, data, { new: true });

export const getMembers = (orgId) =>
  Membership.find({ organizationId: orgId }).populate('userId', 'name email avatarUrl');

export const removeMember = (orgId, userId) =>
  Membership.findOneAndDelete({ organizationId: orgId, userId });

export const countAdmins = (orgId) =>
  Membership.countDocuments({ organizationId: orgId, role: 'org_admin', status: 'active' });

// Atomic ticket counter increment — concurrency-safe
export const incrementTicketCounter = (orgId) =>
  Organization.findByIdAndUpdate(orgId, { $inc: { ticketCounter: 1 } }, { new: true });
