import * as analyticsService from './analytics.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const getOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getOverview(req.organizationId, req.query);
    sendResponse(res, 200, 'Overview metrics', data);
  } catch (err) { next(err); }
};

export const getTicketMetrics = async (req, res, next) => {
  try {
    const data = await analyticsService.getTicketMetrics(req.organizationId, req.query);
    sendResponse(res, 200, 'Ticket metrics', data);
  } catch (err) { next(err); }
};

export const getAgentMetrics = async (req, res, next) => {
  try {
    const data = await analyticsService.getAgentMetrics(req.organizationId, req.query);
    sendResponse(res, 200, 'Agent metrics', data);
  } catch (err) { next(err); }
};

export const getSlaStats = async (req, res, next) => {
  try {
    const data = await analyticsService.getSlaStats(req.organizationId, req.query);
    sendResponse(res, 200, 'SLA statistics', data);
  } catch (err) { next(err); }
};
