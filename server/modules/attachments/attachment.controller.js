import * as attachmentService from './attachment.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const uploadAttachment = async (req, res, next) => {
  try {
    const data = await attachmentService.upload(req.organizationId, req.user._id, req.params.ticketId, req.file);
    sendResponse(res, 201, 'File uploaded', data);
  } catch (err) { next(err); }
};
