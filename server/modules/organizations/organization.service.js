import crypto from 'crypto';
import * as orgRepository from './organization.repository.js';
import * as membershipRepository from '../memberships/membership.repository.js';
import * as invitationRepository from '../invitations/invitation.repository.js';
import { ROLES, MEMBERSHIP_STATUS, INVITATION_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/ApiError.js';
import { enqueueEmail } from '../../queues/email.queue.js';
import { audit } from '../../utils/auditLogger.js';

export const listMyOrganizations = async (userId) => {
  return orgRepository.findByUserId(userId);
};

export const createOrganization = async (userId, { name, slug }) => {
  const existing = await orgRepository.findBySlug(slug);
  if (existing) throw new ApiError(409, 'This slug is already taken');

  const org = await orgRepository.create({ name, slug });

  // Creator becomes the org admin
  await membershipRepository.create({
    organizationId: org._id,
    userId,
    role: ROLES.ORG_ADMIN,
    status: MEMBERSHIP_STATUS.ACTIVE,
  });

  await audit({ actorId: userId, entityType: 'organization', entityId: org._id, action: 'created' });

  return org;
};

export const getOrganization = async (orgId) => {
  const org = await orgRepository.findById(orgId);
  if (!org) throw new ApiError(404, 'Organization not found');
  return org;
};

export const updateOrganization = async (orgId, body) => {
  const org = await orgRepository.updateById(orgId, body);
  if (!org) throw new ApiError(404, 'Organization not found');
  return org;
};

export const listMembers = async (orgId) => {
  return orgRepository.getMembers(orgId);
};

export const inviteMember = async (orgId, invitedBy, { email, role }) => {
  // Check no pending invitation already exists for this email
  const existingInvitation = await invitationRepository.findByEmail(email, orgId);
  if (existingInvitation) throw new ApiError(409, 'An invitation for this email is already pending');

  // Check this email isn't already an active member
  const User = (await import('../../models/User.js')).default;
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    const existingMembership = await membershipRepository.findOne({
      organizationId: orgId,
      userId: existingUser._id,
      status: MEMBERSHIP_STATUS.ACTIVE,
    });
    if (existingMembership) throw new ApiError(409, 'This user is already an active member of the organization');
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const invitation = await invitationRepository.create({
    organizationId: orgId,
    invitedBy,
    email,
    role,
    token: rawToken,
    status: INVITATION_STATUS.PENDING,
    expiresAt,
  });

  await enqueueEmail('email:invitation', {
    email,
    token: rawToken,
    orgId: orgId.toString(),
  });

  await audit({ organizationId: orgId, actorId: invitedBy, entityType: 'invitation', entityId: invitation._id, action: 'sent', metadata: { email, role } });

  return invitation;
};

export const removeMember = async (orgId, userId) => {
  const adminCount = await orgRepository.countAdmins(orgId);
  const membership = await membershipRepository.findOne({ organizationId: orgId, userId });

  if (membership?.role === ROLES.ORG_ADMIN && adminCount <= 1) {
    throw new ApiError(400, 'Cannot remove the last admin of an organization');
  }

  await orgRepository.removeMember(orgId, userId);
};
