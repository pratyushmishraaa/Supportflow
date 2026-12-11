import * as membershipService from './membership.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const acceptInvitation = async (req, res, next) => {
  try {
    const data = await membershipService.acceptInvitation(req.user._id, req.body.token);
    sendResponse(res, 200, 'Invitation accepted', data);
  } catch (err) { next(err); }
};
