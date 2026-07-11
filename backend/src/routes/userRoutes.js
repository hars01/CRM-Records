import { Router } from 'express';
import { createUser, getUsers, updateUser, deleteUser } from '../controllers/userController.js';

import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', authorize('OWNER', 'MANAGER'), createUser);
router.get('/', getUsers);
router.put('/:id', authorize('OWNER', 'MANAGER'), updateUser);
router.delete('/:id', authorize('OWNER', 'MANAGER'), deleteUser);

export { router as userRoutes };
