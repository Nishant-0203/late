const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const requireAuth = require('../middlewares/requireAuth');
const requireAdmin = require('../middlewares/requireAdmin');

// Apply auth middleware to all routes
router.use(requireAuth);

// Generate practice exam for any authenticated user
router.post(
  '/generate-practice-exam',
  aiController.generatePracticeExam
);

// Generate exam questions with AI (admin only)
router.post(
  '/generate-exam',
  requireAdmin,
  aiController.generateExam
);

// Analyze question difficulty (admin only)
router.post(
  '/analyze-question',
  requireAdmin,
  aiController.analyzeQuestion
);

module.exports = router;
