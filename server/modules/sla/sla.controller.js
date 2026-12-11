import * as slaService from './sla.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const listPolicies = async (req, res, next) => {
  try {
    const data = await slaService.listPolicies(req.params.orgId);
    sendResponse(res, 200, 'SLA policies fetched', data);
  } catch (err) { next(err); }
};

export const upsertPolicy = async (req, res, next) => {
  try {
    const data = await slaService.upsertPolicy(req.params.orgId, req.body);
    sendResponse(res, 200, 'SLA policy saved', data);
  } catch (err) { next(err); }
};
