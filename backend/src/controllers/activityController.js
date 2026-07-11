import { Activity } from '../models/Activity.js';
import { createError } from '../middleware/errorHandler.js';

export async function createActivity(req, res, next) {
  try {
    const activity = new Activity(req.body);
    await activity.save();
    res.status(201).json({ success: true, data: activity });
  } catch (err) {
    next(err);
  }
}

export async function getLeadActivities(req, res, next) {
  try {
    const { leadId } = req.params;
    const activities = await Activity.find({ leadId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: activities });
  } catch (err) {
    next(err);
  }
}
