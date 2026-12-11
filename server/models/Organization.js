import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logoUrl: { type: String, default: null },
    settings: {
      supportEmail: { type: String, default: null },
      timezone: { type: String, default: 'UTC' },
      allowCustomerReopens: { type: Boolean, default: true },
    },
    ticketCounter: { type: Number, default: 0 }, // atomic counter for ticket numbers
  },
  { timestamps: true }
);

export default mongoose.model('Organization', organizationSchema);
