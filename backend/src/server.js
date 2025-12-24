require('dotenv').config();
const createApp = require('./app');
const connectDB = require('./config/db');
const { validateClerkConfig } = require('./config/clerk');
const { initializeDefaultBadges } = require('./utils/badgeEngine');

// Validate environment variables
const validateEnv = () => {
  const required = ['PORT', 'MONGODB_URI', 'CLERK_PUBLISHABLE_KEY', 'CLERK_SECRET_KEY'];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing.join(', '));
    console.error('Please check your .env file');
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  try {
    console.log('🚀 Starting MCQ Quiz Platform Server...\n');

    // Validate environment
    validateEnv();
    console.log('✅ Environment variables validated');

    // Validate Clerk configuration
    validateClerkConfig();
    console.log('✅ Clerk configuration validated');

    // Connect to database
    await connectDB();

    // Initialize default badges (only if DB is connected)
    try {
      await initializeDefaultBadges();
    } catch (error) {
      console.warn('⚠️ Could not initialize badges (database not connected)');
    }

    // Create Express app
    const app = createApp();

    // Get port from environment
    const PORT = process.env.PORT || 5000;

    // Start listening
    const server = app.listen(PORT, () => {
      console.log(`\n✅ Server is running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 Health check: http://localhost:${PORT}/health`);
      console.log(`📡 API endpoints: http://localhost:${PORT}/api`);
      console.log('\n=== Available Routes ===');
      console.log('Admin:      /api/admin/*');
      console.log('Exams:      /api/exams/*');
      console.log('Attempts:   /api/attempts/*');
      console.log('Dashboard:  /api/dashboard/*');
      console.log('AI:         /api/ai/*');
      console.log('========================\n');
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        console.log('✅ HTTP server closed');
        
        try {
          const mongoose = require('mongoose');
          await mongoose.connection.close();
          console.log('✅ Database connection closed');
          process.exit(0);
        } catch (error) {
          console.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('⚠️ Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      shutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      shutdown('unhandledRejection');
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
