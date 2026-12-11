import AuditLog from '../models/AuditLog.js';

/**
 * Writes an audit log entry.
 * Fire-and-forget — does not throw on failure.
 */
export const audit = async ({ organizationId = null, actorId, entityType, entityId, action, metadata = {} }) => {
  try {
    await AuditLog.create({ organizationId, actorId, entityType, entityId, action, metadata });
  } catch (err) {
    // Audit failure must not break the main flow
    console.error('Audit log write failed:', err.message);
  }
};
