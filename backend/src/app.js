const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { log, logger } = require('./utils/logger');
const { RATE_LIMIT, HTTP_STATUS } = require('./config/constants');
const { AppError } = require('./utils/errors');

// Import routes
const adminRoutes = require('./routes/admin.routes');
const examRoutes = require('./routes/exam.routes');
const attemptRoutes = require('./routes/attempt.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const aiRoutes = require('./routes/ai.routes');
const userRoutes = require('./routes/user.routes');

/**
 * Initialize Express app with all middlewares and routes
 */
const createApp = () => {
  const app = express();

  // ===== SECURITY MIDDLEWARE =====
  
  // Helmet helps secure Express apps by setting various HTTP headers
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  // ===== CORS CONFIGURATION =====
  
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
    : ['http://localhost:3000', 'http://localhost:5173'];

  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // ===== BODY PARSING =====
  
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ===== LOGGING =====
  
  // Use Winston logger stream for HTTP logging
  if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev', { stream: logger.stream }));
  } else {
    app.use(morgan('combined', { stream: logger.stream }));
  }

  // ===== RATE LIMITING =====
  
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || RATE_LIMIT.WINDOW_MS,
    max: process.env.NODE_ENV === 'development' 
      ? RATE_LIMIT.MAX_REQUESTS_DEV
      : parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || RATE_LIMIT.MAX_REQUESTS,
    message: {
      success: false,
      message: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Apply rate limiter to API routes
  app.use('/api/', limiter);

  // Stricter rate limiting for sensitive operations
  const strictLimiter = rateLimit({
    windowMs: RATE_LIMIT.WINDOW_MS,
    max: process.env.NODE_ENV === 'development' ? RATE_LIMIT.STRICT_MAX_DEV : RATE_LIMIT.STRICT_MAX,
    message: {
      success: false,
      message: 'Too many attempts, please try again later.',
    },
  });

  // ===== HEALTH CHECK =====
  
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Server is running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    });
  });

  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'MCQ Quiz Platform API',
      version: '1.0.0',
      documentation: '/api/docs',
    });
  });

  // ===== API ROUTES =====
  
  app.use('/api/admin', adminRoutes);
  app.use('/api/exams', examRoutes);
  app.use('/api/attempts', strictLimiter, attemptRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/ai', strictLimiter, aiRoutes);
  app.use('/api/users', strictLimiter, userRoutes);

  // ===== ERROR HANDLING =====
  
  // 404 handler  - Route not found
  app.use((req, res) => {
    res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Route not found',
      path: req.path,
    });
  });

  // Global error handler
  app.use((err, req, res, next) => {
    // Log error
    if (err.isOperational) {
      log.warn('Operational error:', { message: err.message, statusCode: err.statusCode, path: req.path });
    } else {
      log.error('Non-operational error:', { message: err.message, stack: err.stack, path: req.path });
    }

    // CORS error
    if (err.message === 'Not allowed by CORS') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'CORS policy violation',
      });
    }

    // JWT/Auth errors
    if (err.name === 'UnauthorizedError' || err.message?.includes('token')) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized - Invalid or missing token',
      });
    }

    // Validation errors
    if (err.name === 'ValidationError' || err.constructor.name === 'ValidationError') {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: err.message || 'Validation error',
        errors: err.errors,
      });
    }

    // MongoDB duplicate key error
    if (err.code === 11000) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Duplicate entry',
        field: Object.keys(err.keyPattern || {})[0],
      });
    }

    // Handle custom AppError instances
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        ...(err.errors && { errors: err.errors }),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
      });
    }

    // Default error
    res.status(err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  });

  return app;
};

module.exports = createApp;
