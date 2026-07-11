import { Router } from 'express';
import { createMeeting, getMeetings, updateMeeting, deleteMeeting } from '../controllers/meetingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', authorize('OWNER', 'MANAGER'), createMeeting);
router.get('/', getMeetings);
router.put('/:id', updateMeeting);
router.delete('/:id', authorize('OWNER', 'MANAGER'), deleteMeeting);

export { router as meetingRoutes };
