// User roles
export const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  ORG_ADMIN: 'org_admin',
  AGENT: 'agent',
  CUSTOMER: 'customer',
});

// Ticket statuses
export const TICKET_STATUS = Object.freeze({
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  WAITING_FOR_CUSTOMER: 'waiting_for_customer',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
});

// Ticket priorities
export const TICKET_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
});

// Message types
export const MESSAGE_TYPE = Object.freeze({
  PUBLIC: 'public',
  INTERNAL: 'internal',
});

// Membership statuses
export const MEMBERSHIP_STATUS = Object.freeze({
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  INVITED: 'invited',
});

// Invitation statuses
export const INVITATION_STATUS = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  EXPIRED: 'expired',
});

// Notification types
export const NOTIFICATION_TYPE = Object.freeze({
  TICKET_CREATED: 'ticket_created',
  TICKET_ASSIGNED: 'ticket_assigned',
  TICKET_UPDATED: 'ticket_updated',
  MESSAGE_NEW: 'message_new',
  SLA_WARNING: 'sla_warning',
  SLA_BREACHED: 'sla_breached',
});

// Pagination defaults
export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
});
