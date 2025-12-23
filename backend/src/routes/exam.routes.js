const express = require('express');
const router = express.Router();
const examController = require('../controllers/exam.controller');
const requireAuth = require('../middlewares/requireAuth');

// Apply auth middleware to all routes
router.use(requireAuth);

// Get categories (public for authenticated users)
router.get('/categories', examController.getCategories);

// Get all exams with filters
router.get('/', examController.getAllExams);

// Get specific exam details
router.get('/:examId', examController.getExamById);

module.exports = router;
