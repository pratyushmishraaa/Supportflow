// TODO: Implement

export const listPolicies = async (orgId) => {
  throw new Error('Not implemented');
};

export const upsertPolicy = async (orgId, body) => {
  // Create or update SLA policy for given priority
  throw new Error('Not implemented');
};

export const calculateDeadlines = async (orgId, priority, createdAt) => {
  // 1. Fetch policy for org + priority
  // 2. Return { responseDeadline, resolutionDeadline }
  throw new Error('Not implemented');
};
