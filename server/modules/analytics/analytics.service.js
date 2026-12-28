import Ticket from '../../models/Ticket.js';
import Message from '../../models/Message.js';
import Membership from '../../models/Membership.js';
import { TICKET_STATUS, ROLES } from '../../config/constants.js';

const buildDateFilter = (query) => {
  const filter = {};
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }
  return filter;
};

export const getOverview = async (orgId, query) => {
  const dateFilter = buildDateFilter(query);
  const base = { organizationId: orgId, ...dateFilter };

  const [total, open, resolved, closed, inProgress] = await Promise.all([
    Ticket.countDocuments(base),
    Ticket.countDocuments({ ...base, status: TICKET_STATUS.OPEN }),
    Ticket.countDocuments({ ...base, status: TICKET_STATUS.RESOLVED }),
    Ticket.countDocuments({ ...base, status: TICKET_STATUS.CLOSED }),
    Ticket.countDocuments({ ...base, status: TICKET_STATUS.IN_PROGRESS }),
  ]);

  return { total, open, resolved, closed, inProgress };
};

export const getTicketMetrics = async (orgId, query) => {
  const dateFilter = buildDateFilter(query);

  const byStatusRaw = await Ticket.aggregate([
    { $match: { organizationId: orgId, ...dateFilter } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byPriorityRaw = await Ticket.aggregate([
    { $match: { organizationId: orgId, ...dateFilter } },
    { $group: { _id: '$priority', count: { $sum: 1 } } },
  ]);

  // Convert arrays to plain objects so the client can do Object.entries()
  const byStatus = Object.fromEntries(byStatusRaw.map(r => [r._id, r.count]));
  const byPriority = Object.fromEntries(byPriorityRaw.map(r => [r._id, r.count]));

  // Average resolution time in hours (for resolved tickets)
  const avgResolution = await Ticket.aggregate([
    {
      $match: {
        organizationId: orgId,
        status: { $in: [TICKET_STATUS.RESOLVED, TICKET_STATUS.CLOSED] },
        'sla.resolvedAt': { $ne: null },
        ...dateFilter,
      },
    },
    {
      $project: {
        resolutionMs: { $subtract: ['$sla.resolvedAt', '$createdAt'] },
      },
    },
    {
      $group: {
        _id: null,
        avgResolutionHours: { $avg: { $divide: ['$resolutionMs', 3600000] } },
      },
    },
  ]);

  return {
    byStatus,
    byPriority,
    avgResolutionHours: avgResolution[0]?.avgResolutionHours ?? null,
  };
};

export const getAgentMetrics = async (orgId, query) => {
  const dateFilter = buildDateFilter(query);

  const agents = await Membership.find({
    organizationId: orgId,
    role: { $in: [ROLES.AGENT, ROLES.ORG_ADMIN] },
    status: 'active',
  }).populate('userId', 'name email');

  const metrics = await Promise.all(
    agents
      .filter(m => m.userId) // skip memberships with deleted users
      .map(async (m) => {
        const agentId = m.userId._id;

        const [assigned, resolved, slaBreached] = await Promise.all([
          Ticket.countDocuments({ organizationId: orgId, assignedAgentId: agentId, ...dateFilter }),
          Ticket.countDocuments({
            organizationId: orgId,
            assignedAgentId: agentId,
            status: { $in: [TICKET_STATUS.RESOLVED, TICKET_STATUS.CLOSED] },
            ...dateFilter,
          }),
          Ticket.countDocuments({
            organizationId: orgId,
            assignedAgentId: agentId,
            'sla.breached': true,
            ...dateFilter,
          }),
        ]);

        return {
          agentId: agentId.toString(),
          name: m.userId.name,
          email: m.userId.email,
          assigned,
          resolved,
          slaBreached,
        };
      })
  );

  return metrics;
};

export const getSlaStats = async (orgId, query) => {
  const dateFilter = buildDateFilter(query);
  const base = { organizationId: orgId, ...dateFilter };

  const [total, breached] = await Promise.all([
    Ticket.countDocuments(base),
    Ticket.countDocuments({ ...base, 'sla.breached': true }),
  ]);

  const byPriorityRaw = await Ticket.aggregate([
    { $match: base },
    {
      $group: {
        _id: '$priority',
        total: { $sum: 1 },
        breached: { $sum: { $cond: ['$sla.breached', 1, 0] } },
      },
    },
  ]);

  // Convert to object keyed by priority
  const byPriority = Object.fromEntries(
    byPriorityRaw.map(r => [r._id, { total: r.total, breached: r.breached }])
  );

  const compliancePercentage = total > 0 ? ((total - breached) / total) * 100 : 100;

  return { total, breached, compliancePercentage, byPriority };
};
