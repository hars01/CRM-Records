import mongoose from 'mongoose';

const callSchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    direction: { type: String, enum: ['INCOMING', 'OUTGOING', 'MISSED'], required: true },
    duration: { type: Number }, // in seconds
    recordingUrl: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Call = mongoose.model('Call', callSchema);
