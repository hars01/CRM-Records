import { LeadSource } from '../models/LeadSource.js';

export async function getAdAccounts(req, res, next) {
  try {
    // Ad accounts are lead sources that are typically OAuth based (Facebook Ads, Google Ads, LinkedIn, TikTok)
    const adAccountNames = ['Facebook Ads', 'Google Ads', 'Instagram', 'Meta', 'LinkedIn', 'TikTok'];
    
    // Seed if missing
    for (const name of adAccountNames) {
      const exists = await LeadSource.findOne({ name });
      if (!exists) {
        await LeadSource.create({ name, type: 'OAUTH' });
      }
    }

    const accounts = await LeadSource.find({ name: { $in: adAccountNames } }).sort({ name: 1 });
    res.status(200).json({ success: true, data: accounts });
  } catch (err) {
    next(err);
  }
}

export async function handleWebhook(req, res, next) {
  try {
    // Mock webhook receiver for ads
    const { source, leadData } = req.body;
    
    res.status(200).json({ success: true, message: `Webhook received for ${source}` });
  } catch (err) {
    next(err);
  }
}
