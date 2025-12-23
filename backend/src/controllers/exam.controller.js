const Exam = require('../models/Exam');
const Question = require('../models/Question');
const ExamAttempt = require('../models/ExamAttempt');

/**
 * Exam Controller - Handles exam-related operations for users
 */

/**
 * Get all available exams for the user
 * GET /api/exams
 */
const getAllExams = async (req, res) => {
  try {
    const { category, difficulty, status } = req.query;
    const userId = req.auth.userId;

    // Build query
    const query = { isPublished: true };
    
    if (category) {
      query.category = category;
    }
    
    if (difficulty) {
      query.difficulty = difficulty;
    }

    // Filter by status (active, upcoming, ended)
    const now = new Date();
    
    if (status === 'active') {
      query.startTime = { $lte: now };
      query.endTime = { $gte: now };
    } else if (status === 'upcoming') {
      query.startTime = { $gt: now };
    } else if (status === 'ended') {
      query.endTime = { $lt: now };
    }

    const exams = await Exam.find(query)
      .select('-createdBy')
      .sort({ startTime: 1 });

    // Add attempt info for each exam
    const examsWithAttempts = await Promise.all(
      exams.map(async (exam) => {
        const attemptCount = await ExamAttempt.countDocuments({
          userId,
          examId: exam._id,
          status: { $in: ['completed', 'auto-submitted'] },
        });

        const questionCount = await Question.countDocuments({ examId: exam._id });

        return {
          ...exam.toObject(),
          questionCount,
          userAttempts: attemptCount,
          attemptsRemaining: Math.max(0, (exam.settings.maxAttempts || 1) - attemptCount),
          isActive: exam.isActive,
          isUpcoming: exam.isUpcoming,
          hasEnded: exam.hasEnded,
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: examsWithAttempts.length,
      data: examsWithAttempts,
    });
  } catch (error) {
    console.error('Get all exams error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get exams.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get exam details by ID
 * GET /api/exams/:examId
 */
const getExamById = async (req, res) => {
  try {
    const { examId } = req.params;
    const userId = req.auth.userId;

    const exam = await Exam.findById(examId).select('-createdBy');
    
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found.',
      });
    }

    if (!exam.isPublished) {
      return res.status(403).json({
        success: false,
        message: 'This exam is not published.',
      });
    }

    // Get question count (but not the questions themselves)
    const questionCount = await Question.countDocuments({ examId });

    // Get user's attempts
    const attempts = await ExamAttempt.find({
      userId,
      examId,
      status: { $in: ['completed', 'auto-submitted'] },
    }).select('score percentage submittedAt status');

    const examData = {
      ...exam.toObject(),
      questionCount,
      userAttempts: attempts.length,
      attemptsRemaining: Math.max(0, (exam.settings.maxAttempts || 1) - attempts.length),
      previousAttempts: attempts,
      isActive: exam.isActive,
      isUpcoming: exam.isUpcoming,
      hasEnded: exam.hasEnded,
    };

    return res.status(200).json({
      success: true,
      data: examData,
    });
  } catch (error) {
    console.error('Get exam by ID error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get exam details.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get exam categories
 * GET /api/exams/categories
 */
const getCategories = async (req, res) => {
  try {
    const categories = await Exam.distinct('category', { isPublished: true });

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('Get categories error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get categories.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = {
  getAllExams,
  getExamById,
  getCategories,
};
