import * as invitationService from './invitation.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const validateInvitationToken = async (req, res, next) => {
  try {
    const data = await invitationService.validateToken(req.params.token);
    sendResponse(res, 200, 'Invitation is valid', data);
  } catch (err) { next(err); }
};
