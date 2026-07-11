import { Router } from 'express';
import { getWhatsAppHistory, getWhatsAppTemplates, sendWhatsAppMessage } from '../controllers/whatsappController.js';

const router = Router();

router.get('/templates', getWhatsAppTemplates);
router.post('/message', sendWhatsAppMessage);
router.get('/:leadId/history', getWhatsAppHistory);

export { router as whatsappRoutes };
