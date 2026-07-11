import { Router } from 'express';
import { getAdAccounts, handleWebhook } from '../controllers/adAccountController.js';

const router = Router();

router.get('/', getAdAccounts);
router.post('/webhook', handleWebhook);

export { router as adAccountRoutes };
