import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    status: { 
      type: String, 
      enum: ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST'], 
      default: 'NEW' 
    },
    source: { type: mongoose.Schema.Types.ObjectId, ref: 'LeadSource' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedExecutive: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String },
    dynamicFields: { type: Map, of: mongoose.Schema.Types.Mixed }, // For CRM Fields
  },
  { timestamps: true }
);

leadSchema.plugin(mongoosePaginate);

export const Lead = mongoose.model('Lead', leadSchema);
