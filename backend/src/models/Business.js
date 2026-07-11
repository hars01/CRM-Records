import mongoose from 'mongoose';

const businessSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    logoUrl: { type: String },
    gstNumber: { type: String },
    address: { type: String },
    timezone: { type: String, default: 'UTC' },
    currency: { type: String, default: 'USD' },
    subscriptionStatus: { type: String, enum: ['ACTIVE', 'PAST_DUE', 'CANCELED'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

export const Business = mongoose.model('Business', businessSchema);
