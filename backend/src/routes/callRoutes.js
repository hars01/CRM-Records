import { Router } from 'express';
import { logCall, getCallHistory } from '../controllers/callController.js';

const router = Router();

router.post('/', logCall);
router.get('/', getCallHistory);

export { router as callRoutes };
