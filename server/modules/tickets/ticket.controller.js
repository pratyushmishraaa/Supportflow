import * as ticketService from './ticket.service.js';
import { sendResponse, buildPagination } from '../../utils/ApiResponse.js';

export const createTicket = async (req, res, next) => {
  try {
    const data = await ticketService.createTicket(req.organizationId, req.user._id, req.body);
    sendResponse(res, 201, 'Ticket created', data);
  } catch (err) { next(err); }
};

export const listTickets = async (req, res, next) => {
  try {
    const { data, total } = await ticketService.listTickets(req.organizationId, req.user, req.query);
    const { page, limit } = req.query;
    sendResponse(res, 200, 'Tickets fetched', data, buildPagination(page ?? 1, limit ?? 20, total));
  } catch (err) { next(err); }
};

export const getTicket = async (req, res, next) => {
  try {
    const data = await ticketService.getTicket(req.organizationId, req.user, req.params.ticketId);
    sendResponse(res, 200, 'Ticket fetched', data);
  } catch (err) { next(err); }
};

export const updateTicket = async (req, res, next) => {
  try {
    const data = await ticketService.updateTicket(req.organizationId, req.user, req.params.ticketId, req.body);
    sendResponse(res, 200, 'Ticket updated', data);
  } catch (err) { next(err); }
};

export const assignTicket = async (req, res, next) => {
  try {
    const data = await ticketService.assignTicket(req.organizationId, req.user, req.params.ticketId, req.body.agentId);
    sendResponse(res, 200, 'Ticket assigned', data);
  } catch (err) { next(err); }
};

export const changeStatus = async (req, res, next) => {
  try {
    const data = await ticketService.changeStatus(req.organizationId, req.user, req.params.ticketId, req.body.status);
    sendResponse(res, 200, 'Status updated', data);
  } catch (err) { next(err); }
};

export const changePriority = async (req, res, next) => {
  try {
    const data = await ticketService.changePriority(req.organizationId, req.user, req.params.ticketId, req.body.priority);
    sendResponse(res, 200, 'Priority updated', data);
  } catch (err) { next(err); }
};
