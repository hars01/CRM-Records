import { Router } from 'express';
import { getLeadSources, connectLeadSource, disconnectLeadSource } from '../controllers/leadSourceController.js';

const router = Router();

router.get('/', getLeadSources);
router.post('/:id/connect', connectLeadSource);
router.post('/:id/disconnect', disconnectLeadSource);

export { router as leadSourceRoutes };
