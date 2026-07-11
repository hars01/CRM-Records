import { Router } from 'express';
import { sendEmail, sendWhatsApp, sendSMS } from '../controllers/engageController.js';

const router = Router();

router.post('/email', sendEmail);
router.post('/whatsapp', sendWhatsApp);
router.post('/sms', sendSMS);

export { router as engageRoutes };
