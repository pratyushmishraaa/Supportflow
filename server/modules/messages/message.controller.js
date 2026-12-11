import * as messageService from './message.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const addMessage = async (req, res, next) => {
  try {
    const data = await messageService.addMessage(req.organizationId, req.user, req.params.ticketId, req.body);
    sendResponse(res, 201, 'Message added', data);
  } catch (err) { next(err); }
};

export const getMessages = async (req, res, next) => {
  try {
    const data = await messageService.getMessages(req.organizationId, req.user, req.params.ticketId);
    sendResponse(res, 200, 'Messages fetched', data);
  } catch (err) { next(err); }
};
