import { Call } from '../models/Call.js';
import { createError } from '../middleware/errorHandler.js';

export async function logCall(req, res, next) {
  try {
    const { leadId, direction, duration, notes } = req.body;
    
    const call = new Call({
      leadId,
      userId: '000000000000000000000000', // Dummy
      direction,
      duration,
      notes,
      recordingUrl: 'https://example.com/dummy-recording.mp3' // Placeholder
    });
    
    await call.save();
    res.status(201).json({ success: true, data: call });
  } catch (err) {
    next(err);
  }
}

export async function getCallHistory(req, res, next) {
  try {
    const { leadId } = req.query;
    const query = leadId ? { leadId } : {};
    
    const calls = await Call.find(query)
      .populate('leadId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(50);
      
    res.status(200).json({ success: true, data: calls });
  } catch (err) {
    next(err);
  }
}
