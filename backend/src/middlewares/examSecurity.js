const ExamAttempt = require('../models/ExamAttempt');
const Exam = require('../models/Exam');
const { log } = require('../utils/logger');

/**
 * Middleware to enforce exam security and proctoring rules
 */
const examSecurity = {
  /**
   * Log a proctoring violation (tab switch, fullscreen exit, etc.)
   */
  logViolation: async (req, res, next) => {
    try {
      const { attemptId } = req.params; // Get from URL params
      const { type: violationType, message } = req.body; // Get type from body
      
      if (!attemptId || !violationType) {
        return res.status(400).json({
          success: false,
          message: 'attemptId and violationType are required.',
        });
      }

      // Find the attempt
      const attempt = await ExamAttempt.findById(attemptId).populate('examId');
      
      if (!attempt) {
        return res.status(404).json({
          success: false,
          message: 'Exam attempt not found.',
        });
      }

      // Verify ownership
      if (attempt.userId.toString() !== req.auth.userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized access to this attempt.',
        });
      }

      // Check if already submitted
      if (attempt.status !== 'in-progress') {
        return res.status(400).json({
          success: false,
          message: 'Cannot log violation for a submitted exam.',
        });
      }

      // Add the violation
      await attempt.addViolation(violationType, message || `${violationType} detected`);

      // Check if auto-submitted
      const wasAutoSubmitted = attempt.proctoring.autoSubmitted;

      // Response
      const response = {
        success: true,
        message: 'Violation logged successfully.',
        data: {
          attemptId: attempt._id,
          violationType,
          totalViolations: attempt.proctoring.violations.length,
          tabSwitchCount: attempt.proctoring.tabSwitchCount,
          fullscreenExitCount: attempt.proctoring.fullscreenExitCount,
          warningsIssued: attempt.proctoring.warningsIssued,
          autoSubmitted: attempt.proctoring.autoSubmitted,
          autoSubmitReason: attempt.proctoring.autoSubmitReason,
        },
      };

      // If auto-submitted, calculate final score
      if (wasAutoSubmitted) {
        response.data.message = 'Exam auto-submitted due to excessive violations.';
        response.data.status = 'auto-submitted';
      }

      return res.status(200).json(response);
    } catch (error) {
      log.error('Exam security violation logging error:', { error });
      
      return res.status(500).json({
        success: false,
        message: 'Failed to log violation.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * Validate exam timing (not started yet or already ended)
   */
  validateExamTiming: async (req, res, next) => {
    try {
      const { examId } = req.params;
      
      const exam = await Exam.findById(examId);
      
      if (!exam) {
        return res.status(404).json({
          success: false,
          message: 'Exam not found.',
        });
      }

      // Skip timing validation for practice exams (always available)
      if (exam.isPractice) {
        req.exam = exam;
        return next();
      }

      const now = new Date();

      // Check if exam has started
      if (now < exam.startTime) {
        return res.status(403).json({
          success: false,
          message: 'Exam has not started yet.',
          startTime: exam.startTime,
          timeRemaining: Math.floor((exam.startTime - now) / 1000),
        });
      }

      // Check if exam has ended
      if (now > exam.endTime) {
        return res.status(403).json({
          success: false,
          message: 'Exam has already ended.',
          endTime: exam.endTime,
        });
      }

      // Exam is active
      req.exam = exam;
      next();
    } catch (error) {
      log.error('Exam timing validation error:', { error });
      
      return res.status(500).json({
        success: false,
        message: 'Failed to validate exam timing.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * Check if user has already exceeded max attempts
   */
  validateMaxAttempts: async (req, res, next) => {
    try {
      const { examId } = req.params;
      const userId = req.auth.userId;

      const exam = await Exam.findById(examId);
      
      if (!exam) {
        return res.status(404).json({
          success: false,
          message: 'Exam not found.',
        });
      }

      // Skip attempt limit for practice exams (allow unlimited attempts)
      if (exam.isPractice) {
        req.exam = exam;
        req.attemptsUsed = 0;
        return next();
      }

      // Get user's completed attempts for this exam
      const completedAttempts = await ExamAttempt.countDocuments({
        userId,
        examId,
        status: { $in: ['completed', 'auto-submitted'] },
      });

      const maxAttempts = exam.settings.maxAttempts || 1;

      if (completedAttempts >= maxAttempts) {
        return res.status(403).json({
          success: false,
          message: `Maximum attempts (${maxAttempts}) reached for this exam.`,
          attemptsUsed: completedAttempts,
          maxAttempts,
        });
      }

      req.exam = exam;
      req.attemptsUsed = completedAttempts;
      next();
    } catch (error) {
      log.error('Max attempts validation error:', { error });
      
      return res.status(500).json({
        success: false,
        message: 'Failed to validate attempts.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },

  /**
   * Validate attempt ownership and status
   */
  validateAttemptOwnership: async (req, res, next) => {
    try {
      const { attemptId } = req.params;
      const userId = req.auth.userId;

      const attempt = await ExamAttempt.findById(attemptId);
      
      if (!attempt) {
        return res.status(404).json({
          success: false,
          message: 'Exam attempt not found.',
        });
      }

      // Verify ownership
      if (attempt.userId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized access to this attempt.',
        });
      }

      req.attempt = attempt;
      next();
    } catch (error) {
      log.error('Attempt ownership validation error:', { error });
      
      return res.status(500).json({
        success: false,
        message: 'Failed to validate attempt.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  },
};

module.exports = examSecurity;
