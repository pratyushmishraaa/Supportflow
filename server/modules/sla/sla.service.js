import * as slaRepository from './sla.repository.js';
import ApiError from '../../utils/ApiError.js';

export const listPolicies = async (orgId) => {
  return slaRepository.findByOrg(orgId);
};

export const upsertPolicy = async (orgId, { priority, responseMinutes, resolutionMinutes, enabled }) => {
  return slaRepository.upsert(orgId, priority, { responseMinutes, resolutionMinutes, enabled });
};

export const calculateDeadlines = async (orgId, priority, createdAt) => {
  const policy = await slaRepository.findByOrgAndPriority(orgId, priority);
  if (!policy || !policy.enabled) return {};

  const responseDeadline = new Date(createdAt.getTime() + policy.responseMinutes * 60 * 1000);
  const resolutionDeadline = new Date(createdAt.getTime() + policy.resolutionMinutes * 60 * 1000);

  return { responseDeadline, resolutionDeadline };
};

export const checkBreached = async (orgId, ticket) => {
  const now = new Date();
  if (ticket.sla?.resolutionDeadline && now > ticket.sla.resolutionDeadline) {
    return true;
  }
  return false;
};
