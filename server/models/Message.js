import mongoose from 'mongoose';
import { MESSAGE_TYPE } from '../config/constants.js';

const messageSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    messageType: { type: String, enum: Object.values(MESSAGE_TYPE), required: true },
    content: { type: String, required: true },
    attachments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Attachment' }],
  },
  { timestamps: true }
);

messageSchema.index({ ticketId: 1, createdAt: 1 });

export default mongoose.model('Message', messageSchema);
