import mongoose from 'mongoose';

const leadSourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g., 'Google Ads', 'Facebook Ads', 'WhatsApp', 'Manual'
    type: { type: String, required: true }, // 'OAUTH', 'WEBHOOK', 'MANUAL', 'CSV'
    isConnected: { type: Boolean, default: false },
    credentials: { type: mongoose.Schema.Types.Mixed }, // OAuth tokens, API keys
    stats: {
      leadCount: { type: Number, default: 0 },
      conversionRate: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export const LeadSource = mongoose.model('LeadSource', leadSourceSchema);
