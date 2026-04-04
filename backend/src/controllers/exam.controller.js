const { log } = require('../utils/logger');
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

    // Build query - include published exams OR practice exams created by this user
    const query = {
      $or: [
        { isPublished: true },
        { isPractice: true, createdBy: userId }
      ]
    };
    
    if (category && category !== 'practice') {
      query.category = category;
    } else if (category === 'practice') {
      // Show only practice exams
      delete query.$or;
      query.isPractice = true;
      query.createdBy = userId;
    }
    
    if (difficulty) {
      query.difficulty = difficulty;
    }

    // Filter by status (active, upcoming, ended) - skip for practice exams
    const now = new Date();
    
    if (status === 'active') {
      query.startTime = { $lte: now };
      query.endTime = { $gte: now };
    } else if (status === 'upcoming') {
      query.startTime = { $gt: now };
    } else if (status === 'ended') {
      query.endTime = { $lt: now };
    } else {
      // By default, hide ended exams (show only active and upcoming)
      // Skip this filter for practice exams (they don't have time restrictions)
      if (!query.isPractice) {
        query.endTime = { $gte: now };
      }
    }

    // Use aggregation pipeline to avoid N+1 queries
    const examsWithAttempts = await Exam.aggregate([
      { $match: query },
      { $sort: { createdAt: -1, startTime: 1 } },
      {
        $lookup: {
          from: 'questions',
          localField: '_id',
          foreignField: 'examId',
          as: 'questions',
          pipeline: [{ $project: { _id: 1 } }],
        },
      },
      {
        $lookup: {
          from: 'examattempts',
          let: { examId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$examId', '$$examId'] },
                    { $eq: ['$userId', userId] },
                    { $in: ['$status', ['completed', 'auto-submitted']] },
                  ],
                },
              },
            },
            { $project: { _id: 1 } },
          ],
          as: 'userAttempts',
        },
      },
      {
        $addFields: {
          questionCount: { $size: '$questions' },
          userAttempts: { $size: '$userAttempts' },
          attemptsRemaining: {
            $max: [
              0,
              {
                $subtract: [
                  { $ifNull: ['$settings.maxAttempts', 1] },
                  { $size: '$userAttempts' },
                ],
              },
            ],
          },
          isActive: {
            $and: [
              { $eq: ['$isPublished', true] },
              { $lte: ['$startTime', now] },
              { $gte: ['$endTime', now] },
            ],
          },
          isUpcoming: {
            $and: [
              { $eq: ['$isPublished', true] },
              { $gt: ['$startTime', now] },
            ],
          },
          hasEnded: { $lt: ['$endTime', now] },
        },
      },
      { $project: { questions: 0, createdBy: 0 } },
    ]);

    return res.status(200).json({
      success: true,
      count: examsWithAttempts.length,
      data: examsWithAttempts,
    });
  } catch (error) {
    log.error('Get all exams error:', error);
    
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

    // Allow access if exam is published OR if it's a practice exam created by this user
    if (!exam.isPublished && !(exam.isPractice && exam.createdBy.toString() === userId.toString())) {
      return res.status(403).json({
        success: false,
        message: 'This exam is not accessible.',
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
    log.error('Get exam by ID error:', error);
    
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
    log.error('Get categories error:', error);
    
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
