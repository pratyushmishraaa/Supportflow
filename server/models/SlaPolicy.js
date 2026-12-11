import mongoose from 'mongoose';
import { TICKET_PRIORITY } from '../config/constants.js';

const slaPolicySchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    priority: { type: String, enum: Object.values(TICKET_PRIORITY), required: true },
    responseMinutes: { type: Number, required: true },
    resolutionMinutes: { type: Number, required: true },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

slaPolicySchema.index({ organizationId: 1, priority: 1 }, { unique: true });

export default mongoose.model('SlaPolicy', slaPolicySchema);
