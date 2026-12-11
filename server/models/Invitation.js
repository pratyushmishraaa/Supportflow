import mongoose from 'mongoose';
import { ROLES, INVITATION_STATUS } from '../config/constants.js';

const invitationSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: [ROLES.ORG_ADMIN, ROLES.AGENT], required: true },
    token: { type: String, required: true, unique: true },
    status: { type: String, enum: Object.values(INVITATION_STATUS), default: INVITATION_STATUS.PENDING },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Invitation', invitationSchema);
