import * as invitationRepository from '../invitations/invitation.repository.js';
import * as membershipRepository from './membership.repository.js';
import { INVITATION_STATUS, MEMBERSHIP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/ApiError.js';
import { audit } from '../../utils/auditLogger.js';

export const acceptInvitation = async (userId, token) => {
  const invitation = await invitationRepository.findByToken(token);

  if (!invitation) throw new ApiError(404, 'Invitation not found');
  if (invitation.status !== INVITATION_STATUS.PENDING) throw new ApiError(400, 'Invitation has already been used');
  if (invitation.expiresAt < new Date()) {
    await invitationRepository.updateByToken(token, { status: INVITATION_STATUS.EXPIRED });
    throw new ApiError(400, 'Invitation has expired');
  }

  // Check not already a member
  const existing = await membershipRepository.findOne({
    organizationId: invitation.organizationId,
    userId,
  });
  if (existing) throw new ApiError(409, 'You are already a member of this organization');

  const membership = await membershipRepository.create({
    organizationId: invitation.organizationId,
    userId,
    role: invitation.role,
    status: MEMBERSHIP_STATUS.ACTIVE,
  });

  await invitationRepository.updateByToken(token, { status: INVITATION_STATUS.ACCEPTED });

  await audit({
    organizationId: invitation.organizationId,
    actorId: userId,
    entityType: 'membership',
    entityId: membership._id,
    action: 'invitation_accepted',
    metadata: { role: invitation.role },
  });

  return membership;
};
