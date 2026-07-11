import { APIKey } from '../models/APIKey.js';
import { createError } from '../middleware/errorHandler.js';
import crypto from 'crypto';

export async function createAPIKey(req, res, next) {
  try {
    const { name } = req.body;
    if (!name) return next(createError('Name is required', 400));

    // Generate a secure random key
    const rawKey = crypto.randomBytes(32).toString('hex');
    const key = `ge_${rawKey}`; // ge_ prefix for GrowEasy

    const apiKey = new APIKey({ name, key });
    await apiKey.save();
    
    // Only return the actual key once during creation
    res.status(201).json({ success: true, data: { _id: apiKey._id, name: apiKey.name, key: apiKey.key, createdAt: apiKey.createdAt } });
  } catch (err) {
    next(err);
  }
}

export async function getAPIKeys(req, res, next) {
  try {
    const keys = await APIKey.find().sort({ createdAt: -1 });
    // Mask the keys before sending
    const maskedKeys = keys.map(k => ({
      _id: k._id,
      name: k.name,
      key: `ge_...${k.key.slice(-4)}`,
      isActive: k.isActive,
      lastUsedAt: k.lastUsedAt,
      createdAt: k.createdAt
    }));
    res.status(200).json({ success: true, data: maskedKeys });
  } catch (err) {
    next(err);
  }
}

export async function deleteAPIKey(req, res, next) {
  try {
    const key = await APIKey.findByIdAndDelete(req.params.id);
    if (!key) return next(createError('API Key not found', 404));
    res.status(200).json({ success: true, message: 'API Key deleted' });
  } catch (err) {
    next(err);
  }
}
