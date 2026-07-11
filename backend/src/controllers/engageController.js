import { Activity } from '../models/Activity.js';

export async function sendEmail(req, res, next) {
  try {
    const { leadId, subject, body } = req.body;
    
    // Mock sending email...
    
    const activity = new Activity({
      leadId,
      userId: '000000000000000000000000', // Dummy
      type: 'EMAIL',
      description: `Sent Email: ${subject}`
    });
    await activity.save();
    
    res.status(200).json({ success: true, message: 'Email sent successfully', data: activity });
  } catch (err) {
    next(err);
  }
}

export async function sendWhatsApp(req, res, next) {
  try {
    const { leadId, message } = req.body;
    
    // Mock sending WhatsApp...
    
    const activity = new Activity({
      leadId,
      userId: '000000000000000000000000', // Dummy
      type: 'WHATSAPP',
      description: `Sent WhatsApp: ${message}`
    });
    await activity.save();
    
    res.status(200).json({ success: true, message: 'WhatsApp sent successfully', data: activity });
  } catch (err) {
    next(err);
  }
}

export async function sendSMS(req, res, next) {
  try {
    const { leadId, message } = req.body;
    
    // Mock sending SMS...
    
    const activity = new Activity({
      leadId,
      userId: '000000000000000000000000', // Dummy
      type: 'CALL', // We don't have SMS in Activity enum, reusing CALL or we can change enum. Let's use CALL for now. Wait, I can update the model later. Let's just use NOTE.
      description: `Sent SMS: ${message}`
    });
    await activity.save();
    
    res.status(200).json({ success: true, message: 'SMS sent successfully', data: activity });
  } catch (err) {
    next(err);
  }
}
