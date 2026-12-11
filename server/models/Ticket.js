import mongoose from 'mongoose';
import { TICKET_STATUS, TICKET_PRIORITY } from '../config/constants.js';

const ticketSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    ticketNumber: { type: Number, required: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedAgentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: Object.values(TICKET_STATUS), default: TICKET_STATUS.OPEN },
    priority: { type: String, enum: Object.values(TICKET_PRIORITY), default: TICKET_PRIORITY.MEDIUM },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    tags: [{ type: String }],
    sla: {
      responseDeadline: { type: Date, default: null },
      resolutionDeadline: { type: Date, default: null },
      firstResponseAt: { type: Date, default: null },
      resolvedAt: { type: Date, default: null },
      breached: { type: Boolean, default: false },
    },
    history: [
      {
        field: String,
        oldValue: mongoose.Schema.Types.Mixed,
        newValue: mongoose.Schema.Types.Mixed,
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Recommended indexes from PRD
ticketSchema.index({ organizationId: 1, ticketNumber: 1 }, { unique: true });
ticketSchema.index({ organizationId: 1, status: 1, createdAt: -1 });
ticketSchema.index({ organizationId: 1, assignedAgentId: 1 });

export default mongoose.model('Ticket', ticketSchema);
