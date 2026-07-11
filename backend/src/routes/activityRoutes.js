import { Router } from 'express';
import { createActivity, getLeadActivities } from '../controllers/activityController.js';

const router = Router({ mergeParams: true }); // mergeParams to get leadId if nested

router.post('/', createActivity);
router.get('/', getLeadActivities);

export { router as activityRoutes };
