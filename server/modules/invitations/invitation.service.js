import * as invitationRepository from './invitation.repository.js';
import { INVITATION_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/ApiError.js';

export const validateToken = async (token) => {
  const invitation = await invitationRepository.findByToken(token);

  if (!invitation) throw new ApiError(404, 'Invitation not found');
  if (invitation.status === INVITATION_STATUS.ACCEPTED) throw new ApiError(400, 'Invitation already accepted');
  if (invitation.status === INVITATION_STATUS.EXPIRED || invitation.expiresAt < new Date()) {
    throw new ApiError(400, 'Invitation has expired');
  }

  return {
    email: invitation.email,
    role: invitation.role,
    organizationId: invitation.organizationId,
    expiresAt: invitation.expiresAt,
  };
};
