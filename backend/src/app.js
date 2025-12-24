const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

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
    ? process.env.ALLOWED_ORIGINS.split(',') 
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
  
  if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }

  // ===== RATE LIMITING =====
  
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: process.env.NODE_ENV === 'development' 
      ? 1000 // Higher limit for development (React StrictMode causes double calls)
      : parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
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
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: process.env.NODE_ENV === 'development' ? 200 : 20, // Higher limit for development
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
  app.use('/api/attempts', attemptRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/users', userRoutes);

  // ===== TEST ROUTES (Remove in production) =====
  
  if (process.env.NODE_ENV === 'development') {
    const User = require('./models/User');
    const Exam = require('./models/Exam');
    const Question = require('./models/Question');

    // Test: Create sample exam with admin user
    app.get('/api/test/create-exam', async (req, res) => {
      try {
        let admin = await User.findOne({ email: 'admin@test.com' });
        if (!admin) {
          admin = await User.create({
            clerkUserId: 'test_admin_' + Date.now(),
            email: 'admin@test.com',
            name: 'Test Admin',
            role: 'admin'
          });
        }
        
        const exam = await Exam.create({
          title: 'JavaScript Fundamentals Quiz',
          description: 'Test your knowledge of JavaScript basics including variables, functions, and arrays',
          category: 'programming',
          difficulty: 'medium',
          duration: 30,
          totalMarks: 50,
          passingMarks: 20,
          startTime: new Date('2025-01-01'),
          endTime: new Date('2026-12-31'),
          createdBy: admin._id,
          isPublished: true,
          instructions: 'Answer all questions to the best of your ability.'
        });
        
        res.json({ 
          success: true, 
          message: 'Test exam created successfully',
          data: { 
            examId: exam._id, 
            adminId: admin._id,
            exam: exam 
          }
        });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Test: Add questions to exam
    app.get('/api/test/create-questions/:examId', async (req, res) => {
      try {
        const questions = await Question.insertMany([
          {
            examId: req.params.examId,
            questionText: 'What is the correct syntax for declaring a variable in JavaScript?',
            options: {
              A: 'var x = 5;',
              B: 'variable x = 5;',
              C: 'v x = 5;',
              D: 'int x = 5;'
            },
            correctOption: 'A',
            explanation: 'In JavaScript, variables are declared using var, let, or const keywords.',
            marks: 5,
            difficulty: 'easy',
            order: 0
          },
          {
            examId: req.params.examId,
            questionText: 'Which method adds an element to the end of an array?',
            options: {
              A: 'append()',
              B: 'push()',
              C: 'add()',
              D: 'insert()'
            },
            correctOption: 'B',
            explanation: 'The push() method adds one or more elements to the end of an array.',
            marks: 5,
            difficulty: 'easy',
            order: 1
          },
          {
            examId: req.params.examId,
            questionText: 'What does the strict equality operator "===" check?',
            options: {
              A: 'Value only',
              B: 'Type only',
              C: 'Both value and type',
              D: 'Neither value nor type'
            },
            correctOption: 'C',
            explanation: 'The === operator checks both value and type, unlike == which only checks value.',
            marks: 5,
            difficulty: 'medium',
            order: 2
          },
          {
            examId: req.params.examId,
            questionText: 'Which of the following is NOT a JavaScript data type?',
            options: {
              A: 'String',
              B: 'Boolean',
              C: 'Float',
              D: 'Undefined'
            },
            correctOption: 'C',
            explanation: 'JavaScript uses "Number" for all numeric values, there is no separate Float type.',
            marks: 5,
            difficulty: 'medium',
            order: 3
          },
          {
            examId: req.params.examId,
            questionText: 'What is the output of: typeof null?',
            options: {
              A: 'null',
              B: 'undefined',
              C: 'object',
              D: 'number'
            },
            correctOption: 'C',
            explanation: 'typeof null returns "object" - this is a known quirk in JavaScript.',
            marks: 5,
            difficulty: 'hard',
            order: 4
          }
        ]);
        
        res.json({ 
          success: true, 
          message: `${questions.length} questions added successfully`,
          count: questions.length,
          questions: questions 
        });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Test: Get all exams (no auth required)
    app.get('/api/test/exams', async (req, res) => {
      try {
        const exams = await Exam.find({ isPublished: true })
          .populate('createdBy', 'name email');
        
        const examsWithQuestionCount = await Promise.all(
          exams.map(async (exam) => {
            const questionCount = await Question.countDocuments({ examId: exam._id });
            return {
              ...exam.toObject(),
              questionCount
            };
          })
        );
        
        res.json({ 
          success: true, 
          count: examsWithQuestionCount.length, 
          exams: examsWithQuestionCount 
        });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Test: Get exam questions (no auth)
    app.get('/api/test/exam/:examId/questions', async (req, res) => {
      try {
        const exam = await Exam.findById(req.params.examId);
        const questions = await Question.find({ examId: req.params.examId })
          .sort({ order: 1 });
        
        res.json({ 
          success: true,
          exam: {
            title: exam.title,
            totalMarks: exam.totalMarks,
            duration: exam.duration
          },
          count: questions.length,
          questions: questions 
        });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Test: AI Question Generation (no auth)
    app.post('/api/test/ai-generate', async (req, res) => {
      try {
        const { category, difficulty, numberOfQuestions, topic } = req.body;
        
        // Import the AI controller function
        const aiController = require('./controllers/ai.controller');
        
        // Create a mock request/response to call the controller
        const mockReq = {
          body: { category, difficulty, numberOfQuestions, topic }
        };
        
        const mockRes = {
          json: (data) => res.json(data),
          status: function(code) {
            res.status(code);
            return this;
          }
        };
        
        await aiController.generateExam(mockReq, mockRes);
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    console.log('🧪 Test routes enabled at /api/test/*');
  }

  // ===== ERROR HANDLING =====
  
  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: 'Route not found',
      path: req.path,
    });
  });

  // Global error handler
  app.use((err, req, res, next) => {
    console.error('Error:', err);

    // CORS error
    if (err.message === 'Not allowed by CORS') {
      return res.status(403).json({
        success: false,
        message: 'CORS policy violation',
      });
    }

    // JWT/Auth errors
    if (err.name === 'UnauthorizedError' || err.message?.includes('token')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - Invalid or missing token',
      });
    }

    // Validation errors
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: err.errors,
      });
    }

    // MongoDB duplicate key error
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate entry',
        field: Object.keys(err.keyPattern)[0],
      });
    }

    // Default error
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  });

  return app;
};

module.exports = createApp;
