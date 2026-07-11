import { Router } from 'express';
import { createTask, getTasks, updateTask } from '../controllers/taskController.js';

import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', authorize('OWNER', 'MANAGER'), createTask);
router.get('/', getTasks);
router.put('/:id', updateTask);

export { router as taskRoutes };
