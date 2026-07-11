import mongoose from 'mongoose';

const crmFieldSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    label: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['TEXT', 'TEXTAREA', 'DROPDOWN', 'CHECKBOX', 'RADIO', 'DATE', 'EMAIL', 'PHONE', 'NUMBER', 'CURRENCY'], 
      required: true 
    },
    options: [{ type: String }], // For dropdowns/radio
    required: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CRMField = mongoose.model('CRMField', crmFieldSchema);
