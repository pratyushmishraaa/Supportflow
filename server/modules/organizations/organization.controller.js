import * as orgService from './organization.service.js';
import { sendResponse } from '../../utils/ApiResponse.js';

export const listMyOrganizations = async (req, res, next) => {
  try {
    const data = await orgService.listMyOrganizations(req.user._id);
    sendResponse(res, 200, 'Organizations fetched', data);
  } catch (err) { next(err); }
};

export const createOrganization = async (req, res, next) => {
  try {
    const data = await orgService.createOrganization(req.user._id, req.body);
    sendResponse(res, 201, 'Organization created', data);
  } catch (err) { next(err); }
};

export const getOrganization = async (req, res, next) => {
  try {
    const data = await orgService.getOrganization(req.params.orgId);
    sendResponse(res, 200, 'Organization fetched', data);
  } catch (err) { next(err); }
};

export const updateOrganization = async (req, res, next) => {
  try {
    const data = await orgService.updateOrganization(req.params.orgId, req.body);
    sendResponse(res, 200, 'Organization updated', data);
  } catch (err) { next(err); }
};

export const listMembers = async (req, res, next) => {
  try {
    const data = await orgService.listMembers(req.params.orgId);
    sendResponse(res, 200, 'Members fetched', data);
  } catch (err) { next(err); }
};

export const inviteMember = async (req, res, next) => {
  try {
    const data = await orgService.inviteMember(req.params.orgId, req.user._id, req.body);
    sendResponse(res, 201, 'Invitation sent', data);
  } catch (err) { next(err); }
};

export const removeMember = async (req, res, next) => {
  try {
    await orgService.removeMember(req.params.orgId, req.params.userId);
    sendResponse(res, 200, 'Member removed');
  } catch (err) { next(err); }
};
