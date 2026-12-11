import SlaPolicy from '../../models/SlaPolicy.js';

export const findByOrg = (orgId) => SlaPolicy.find({ organizationId: orgId });

export const findByOrgAndPriority = (orgId, priority) =>
  SlaPolicy.findOne({ organizationId: orgId, priority });

export const upsert = (orgId, priority, data) =>
  SlaPolicy.findOneAndUpdate(
    { organizationId: orgId, priority },
    { ...data, organizationId: orgId, priority },
    { new: true, upsert: true }
  );
