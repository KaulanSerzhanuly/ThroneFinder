import app from './app.js';
import { config } from './config/env.js';
import { NotificationService } from './services/notificationService.js';
import prisma from './config/database.js';

const PORT = config.port;

async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');

    // Start notification service
    NotificationService.start();
    console.log('✅ Notification service started');

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📍 Environment: ${config.nodeEnv}`);
      console.log(`🔗 API: http://localhost:${PORT}`);
      console.log(`💊 Health: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  NotificationService.stop();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  NotificationService.stop();
  await prisma.$disconnect();
  process.exit(0);
});

startServer();