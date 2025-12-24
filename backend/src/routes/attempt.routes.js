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

// Resume existing attempt
router.get('/resume/:attemptId', attemptController.resumeAttempt);

// Save answer (auto-save during exam)
router.post(
  '/:attemptId/answer',
  examSecurity.validateAttemptOwnership,
  attemptController.saveAnswer
);

router.put(
  '/:attemptId/answer',
  examSecurity.validateAttemptOwnership,
  attemptController.saveAnswer
);

// Submit exam
router.post('/:attemptId/submit', attemptController.submitExam);

// Log proctoring violation
router.post('/:attemptId/violation', examSecurity.logViolation);

// Get attempt result
router.get('/:attemptId/result', attemptController.getAttemptResult);

// Get user's attempt history
router.get('/history', attemptController.getAttemptHistory);
router.get('/my-attempts', attemptController.getAttemptHistory);

module.exports = router;
