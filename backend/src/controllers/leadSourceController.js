import { LeadSource } from '../models/LeadSource.js';
import { createError } from '../middleware/errorHandler.js';

export async function getLeadSources(req, res, next) {
  try {
    let sources = await LeadSource.find().sort({ createdAt: -1 });
    
    if (sources.length === 0) {
      // Seed default sources
      await LeadSource.insertMany([
        { name: 'Google Ads', type: 'OAUTH' },
        { name: 'Facebook Ads', type: 'OAUTH' },
        { name: 'WhatsApp', type: 'WEBHOOK' }
      ]);
      sources = await LeadSource.find().sort({ createdAt: -1 });
    }
    
    res.status(200).json({ success: true, data: sources });
  } catch (err) {
    next(err);
  }
}

export async function connectLeadSource(req, res, next) {
  try {
    const { id } = req.params;
    // Mock OAuth connection
    const source = await LeadSource.findByIdAndUpdate(
      id, 
      { isConnected: true, credentials: { token: 'mock_token' } },
      { new: true }
    );
    if (!source) return next(createError('Source not found', 404));
    res.status(200).json({ success: true, data: source });
  } catch (err) {
    next(err);
  }
}

export async function disconnectLeadSource(req, res, next) {
  try {
    const { id } = req.params;
    const source = await LeadSource.findByIdAndUpdate(
      id, 
      { isConnected: false, credentials: null },
      { new: true }
    );
    if (!source) return next(createError('Source not found', 404));
    res.status(200).json({ success: true, data: source });
  } catch (err) {
    next(err);
  }
}
