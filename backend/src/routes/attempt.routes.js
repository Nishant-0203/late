const express = require('express');
const router = express.Router();
const attemptController = require('../controllers/attempt.controller');
const requireAuth = require('../middlewares/requireAuth');
const examSecurity = require('../middlewares/examSecurity');

// Apply auth middleware to all routes
router.use(requireAuth);

// Start exam attempt
router.post(
  '/start/:examId',
  examSecurity.validateExamTiming,
  examSecurity.validateMaxAttempts,
  attemptController.startExam
);

// Save answer (auto-save during exam)
router.put(
  '/:attemptId/answer',
  examSecurity.validateAttemptOwnership,
  attemptController.saveAnswer
);

// Submit exam
router.post('/:attemptId/submit', attemptController.submitExam);

// Log proctoring violation
router.post('/violation', examSecurity.logViolation);

// Get attempt result
router.get('/:attemptId/result', attemptController.getAttemptResult);

// Get user's attempt history
router.get('/history', attemptController.getAttemptHistory);

module.exports = router;
