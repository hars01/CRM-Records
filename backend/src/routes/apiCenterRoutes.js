import { Router } from 'express';
import { createAPIKey, getAPIKeys, deleteAPIKey } from '../controllers/apiCenterController.js';

const router = Router();

router.post('/', createAPIKey);
router.get('/', getAPIKeys);
router.delete('/:id', deleteAPIKey);

export { router as apiCenterRoutes };
