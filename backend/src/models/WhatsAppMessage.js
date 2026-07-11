import mongoose from 'mongoose';

const whatsappMessageSchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    direction: { type: String, enum: ['INBOUND', 'OUTBOUND'], required: true },
    content: { type: String, required: true },
    status: { type: String, enum: ['SENT', 'DELIVERED', 'READ', 'FAILED'], default: 'SENT' },
    messageId: { type: String }, // ID from WhatsApp API
  },
  { timestamps: true }
);

export const WhatsAppMessage = mongoose.model('WhatsAppMessage', whatsappMessageSchema);
