import { WhatsAppMessage } from '../models/WhatsAppMessage.js';
import { createError } from '../middleware/errorHandler.js';

export async function getWhatsAppHistory(req, res, next) {
  try {
    const { leadId } = req.params;
    const messages = await WhatsAppMessage.find({ leadId }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
}

export async function getWhatsAppTemplates(req, res, next) {
  try {
    // Mock templates
    const templates = [
      { id: '1', name: 'welcome_message', content: 'Hi {{name}}, welcome to GrowEasy! How can we help you today?' },
      { id: '2', name: 'follow_up', content: 'Hello {{name}}, just following up on our previous conversation. Are you still interested?' },
      { id: '3', name: 'meeting_reminder', content: 'Reminder: You have a meeting scheduled with us shortly.' }
    ];
    res.status(200).json({ success: true, data: templates });
  } catch (err) {
    next(err);
  }
}

export async function sendWhatsAppMessage(req, res, next) {
  try {
    const { leadId, content } = req.body;
    const message = new WhatsAppMessage({
      leadId,
      direction: 'OUTBOUND',
      content,
      status: 'SENT'
    });
    await message.save();
    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
}
