import { Router } from 'express';
import { getBusinessInfo, updateBusinessInfo } from '../controllers/businessController.js';

const router = Router();

router.get('/', getBusinessInfo);
router.put('/', updateBusinessInfo);

export { router as businessRoutes };
