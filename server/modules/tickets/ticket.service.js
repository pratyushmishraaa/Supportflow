// Business logic for tickets
// TODO: Implement each function

export const createTicket = async (orgId, customerId, body) => {
  // 1. Validate subject, description, priority, category
  // 2. Increment org ticket counter (atomic) to get unique ticketNumber
  // 3. Create ticket with status=open
  // 4. Write audit log
  // 5. Enqueue ticket-created notification
  throw new Error('Not implemented');
};

export const listTickets = async (orgId, user, query) => {
  // 1. Customers see only their own tickets
  // 2. Agents/admins see all org tickets
  // 3. Apply status/priority/agent/date filters
  // 4. Apply search on subject/ticketNumber
  // 5. Paginate with bounded page size
  throw new Error('Not implemented');
};

export const getTicket = async (orgId, user, ticketId) => {
  // 1. Find ticket by orgId + ticketId
  // 2. Customers can only see their own ticket
  throw new Error('Not implemented');
};

export const updateTicket = async (orgId, user, ticketId, body) => {
  throw new Error('Not implemented');
};

export const assignTicket = async (orgId, user, ticketId, agentId) => {
  // 1. Verify agentId is active org member with agent/admin role
  // 2. Update assignedAgentId
  // 3. Append history entry
  // 4. Audit + notify new assignee
  throw new Error('Not implemented');
};

export const changeStatus = async (orgId, user, ticketId, status) => {
  // 1. Validate transition is allowed
  // 2. Update status
  // 3. If resolved: set resolvedAt, stop SLA timer
  // 4. Append history + audit
  throw new Error('Not implemented');
};

export const changePriority = async (orgId, user, ticketId, priority) => {
  // 1. Validate priority enum
  // 2. Update priority
  // 3. Append history + audit
  throw new Error('Not implemented');
};
