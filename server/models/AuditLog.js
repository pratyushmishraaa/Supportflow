import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    entityType: { type: String, required: true }, // e.g. 'ticket', 'membership'
    entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
    action: { type: String, required: true },     // e.g. 'created', 'assigned', 'status_changed'
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditLogSchema.index({ organizationId: 1, entityType: 1, entityId: 1 });

export default mongoose.model('AuditLog', auditLogSchema);
