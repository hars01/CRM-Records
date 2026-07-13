import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/index.js';
import { logger } from './config/logger.js';
import { importRoutes } from './routes/importRoutes.js';
import { leadRoutes } from './routes/leadRoutes.js';
import { activityRoutes } from './routes/activityRoutes.js';
import { taskRoutes } from './routes/taskRoutes.js';
import { engageRoutes } from './routes/engageRoutes.js';
import { userRoutes } from './routes/userRoutes.js';
import { leadSourceRoutes } from './routes/leadSourceRoutes.js';
import { adAccountRoutes } from './routes/adAccountRoutes.js';
import { whatsappRoutes } from './routes/whatsappRoutes.js';
import { callRoutes } from './routes/callRoutes.js';
import { crmFieldRoutes } from './routes/crmFieldRoutes.js';
import { apiCenterRoutes } from './routes/apiCenterRoutes.js';
import { authRoutes } from './routes/authRoutes.js';
import { meetingRoutes } from './routes/meetingRoutes.js';
import { businessRoutes } from './routes/businessRoutes.js';
import { profileRoutes } from './routes/profileRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { protect } from './middleware/authMiddleware.js';
import cookieParser from 'cookie-parser';

export function createApp() {
  const app = express();

  app.use(helmet());

  // app.use(
  //   cors({
  //     origin: [config.FRONTEND_URL, 'http://localhost:3000'],
  //     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  //     allowedHeaders: ['Content-Type', 'Authorization'],
  //   }),
  // );
  app.use(
    cors({
      origin: [
        "http://localhost:3000",
        "https://hiharshcrm.vercel.app",
        config.FRONTEND_URL,
      ],
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  const limiter = rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MS,
    max: config.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
  });
  app.use('/api', limiter);

  app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    next();
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/v1/auth', authRoutes);

  // Protect all other v1 routes
  app.use('/api/v1', protect);

  app.use('/api/v1/import', importRoutes);
  app.use('/api/v1/leads', leadRoutes);
  app.use('/api/v1/activities', activityRoutes);
  app.use('/api/v1/tasks', taskRoutes);
  app.use('/api/v1/engage', engageRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/lead-sources', leadSourceRoutes);
  app.use('/api/v1/ad-accounts', adAccountRoutes);
  app.use('/api/v1/whatsapp', whatsappRoutes);
  app.use('/api/v1/calls', callRoutes);
  app.use('/api/v1/crm-fields', crmFieldRoutes);
  app.use('/api/v1/api-keys', apiCenterRoutes);
  app.use('/api/v1/business', businessRoutes);
  app.use('/api/v1/profile', profileRoutes);
  app.use('/api/v1/meetings', meetingRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use(errorHandler);

  return app;
}
