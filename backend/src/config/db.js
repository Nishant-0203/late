const mongoose = require('mongoose');
const { log } = require('../utils/logger');
const { PERFORMANCE } = require('./constants');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: PERFORMANCE.DB_QUERY_TIMEOUT,
      socketTimeoutMS: PERFORMANCE.DB_SOCKET_TIMEOUT,
    });

    log.info(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      log.error(`❌ MongoDB connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      log.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      log.info('✅ MongoDB reconnected');
    });

  } catch (error) {
    log.error(`❌ Error connecting to MongoDB: ${error.message}`);
    log.error('❌ Server cannot start without database connection.');
    log.error('⚠️ Please check your MongoDB connection string and IP whitelist settings.');
    process.exit(1);
  }
};

module.exports = connectDB;
