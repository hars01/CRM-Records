import { Router } from 'express';
import { ownerActivate, login, logout, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/activate', ownerActivate);
router.post('/login', login);
router.get('/logout', logout);
router.get('/me', protect, getMe);

export { router as authRoutes };
