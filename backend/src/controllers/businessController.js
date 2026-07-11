import { Business } from '../models/Business.js';

export async function getBusinessInfo(req, res, next) {
  try {
    let business = await Business.findOne();
    if (!business) {
      // Seed default business
      business = await Business.create({ companyName: 'GrowEasy Inc.' });
    }
    res.status(200).json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}

export async function updateBusinessInfo(req, res, next) {
  try {
    const business = await Business.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.status(200).json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
}
