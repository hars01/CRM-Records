import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['NOTE', 'EMAIL', 'CALL', 'WHATSAPP', 'MEETING', 'STATUS_CHANGE'], required: true },
    description: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed }, // any extra data
  },
  { timestamps: true }
);

export const Activity = mongoose.model('Activity', activitySchema);
