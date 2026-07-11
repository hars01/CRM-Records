import { createApp } from './app.js';
import { config } from './config/index.js';
import { logger } from './config/logger.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';

const startServer = async () => {
  await connectDB();

  // Seed initial Owner
  const ownerExists = await User.findOne({ role: 'OWNER' });
  if (!ownerExists) {
    await User.create({
      name: 'System Admin',
      email: 'admin@groweasy.com',
      password: 'temp', // will be overwritten on activation
      role: 'OWNER',
      accessCode: config.OWNER_ACCESS_CODE,
      isFirstLogin: true
    });
    logger.info(`Initial OWNER seeded with accessCode: ${config.OWNER_ACCESS_CODE}`);
  }

  const app = createApp();

  const server = app.listen(config.PORT, () => {
    logger.info(`🚀 GrowEasy CRM Backend running on port ${config.PORT}`);
    logger.info(`   Environment: ${config.NODE_ENV}`);
    logger.info(`   AI Provider: ${config.AI_PROVIDER} (${config.AI_MODEL})`);
    logger.info(`   CORS allowed: ${config.FRONTEND_URL}`);
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully...');
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully...');
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });
};

startServer();

