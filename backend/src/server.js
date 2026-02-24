require('dotenv').config();
const createApp = require('./app');
const connectDB = require('./config/db');
const { validateClerkConfig } = require('./config/clerk');
const { initializeDefaultBadges } = require('./utils/badgeEngine');
const { log } = require('./utils/logger');
const { validateEnv } = require('./utils/envValidator');

// Start server
const startServer = async () => {
  try {
    log.info('🚀 Starting MCQ Quiz Platform Server...\n');

    // Validate environment variables
    validateEnv();

    // Validate Clerk configuration
    validateClerkConfig();
    log.info('✅ Clerk configuration validated');

    // Connect to database
    await connectDB();

    // Initialize default badges (only if DB is connected)
    try {
      await initializeDefaultBadges();
    } catch (error) {
      log.warn('⚠️ Could not initialize badges (database not connected)');
    }

    // Create Express app
    const app = createApp();

    // Get port from environment
    const PORT = process.env.PORT || 5000;

    // Start listening
    const server = app.listen(PORT, () => {
      log.info(`\n✅ Server is running on port ${PORT}`);
      log.info(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      log.info(`🌐 Health check: http://localhost:${PORT}/health`);
      log.info(`📡 API endpoints: http://localhost:${PORT}/api`);
      log.info('\n=== Available Routes ===');
      log.info('Admin:      /api/admin/*');
      log.info('Exams:      /api/exams/*');
      log.info('Attempts:   /api/attempts/*');
      log.info('Dashboard:  /api/dashboard/*');
      log.info('AI:         /api/ai/*');
      log.info('========================\n');
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      log.info(`\n${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        log.info('✅ HTTP server closed');
        
        try {
          const mongoose = require('mongoose');
          await mongoose.connection.close();
          log.info('✅ Database connection closed');
          process.exit(0);
        } catch (error) {
          log.error('❌ Error during shutdown:', { error: error.message });
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        log.error('⚠️ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      log.error('❌ Uncaught Exception:', { error: error.message, stack: error.stack });
      shutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      log.error('❌ Unhandled Rejection:', { reason, promise });
      shutdown('unhandledRejection');
    });

  } catch (error) {
    log.error('❌ Failed to start server:', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

// Start the server
startServer();
