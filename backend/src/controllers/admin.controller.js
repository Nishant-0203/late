const Exam = require('../models/Exam');
const Question = require('../models/Question');
const ExamAttempt = require('../models/ExamAttempt');
const User = require('../models/User');

/**
 * Admin Controller - Handles all admin operations
 */

/**
 * Create a new exam
 * POST /api/admin/exams
 */
const createExam = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      duration,
      totalMarks,
      passingMarks,
      negativeMarking,
      startTime,
      endTime,
      settings,
      tags,
      instructions,
      questions, // Add questions from request body
    } = req.body;

    // Validation
    if (!title || !description || !category || !difficulty || !duration || !totalMarks) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: title, description, category, difficulty, duration, totalMarks.',
      });
    }

    // Set default times if not provided
    const examStartTime = startTime ? new Date(startTime) : new Date();
    const examEndTime = endTime ? new Date(endTime) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year from now

    // Create exam
    const exam = await Exam.create({
      title,
      description,
      category,
      difficulty,
      duration,
      totalMarks,
      passingMarks: passingMarks || totalMarks * 0.4, // Default 40%
      negativeMarking: negativeMarking || { enabled: false, marksPerWrong: 0 },
      startTime: examStartTime,
      endTime: examEndTime,
      createdBy: req.auth.userId,
      settings: settings || {},
      tags: tags || [],
      instructions,
      isPublished: true, // Auto-publish exams
    });

    // Create questions if provided
    console.log('📋 Received questions:', questions ? questions.length : 0, 'questions');
    if (questions && Array.isArray(questions) && questions.length > 0) {
      const questionDocs = questions.map((q) => {
        // Convert array format to object format for database
        const optionsObj = Array.isArray(q.options)
          ? {
              A: q.options[0] || '',
              B: q.options[1] || '',
              C: q.options[2] || '',
              D: q.options[3] || '',
            }
          : q.options;

        // Convert index to letter format
        const correctOption = typeof q.correctAnswer === 'number'
          ? ['A', 'B', 'C', 'D'][q.correctAnswer]
          : q.correctOption || 'A';

        return {
          examId: exam._id,
          questionText: q.questionText,
          options: optionsObj,
          correctOption: correctOption,
          marks: q.marks || 1,
          explanation: q.explanation || '',
        };
      });

      console.log('💾 Inserting questions into database...');
      const insertedQuestions = await Question.insertMany(questionDocs);
      console.log(`✅ Successfully inserted ${insertedQuestions.length} questions`);
    }

    return res.status(201).json({
      success: true,
      message: 'Exam created successfully.',
      data: exam,
    });
  } catch (error) {
    console.error('Create exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to create exam.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Update an exam
 * PUT /api/admin/exams/:examId
 */
const updateExam = async (req, res) => {
  try {
    const { examId } = req.params;
    const updates = req.body;

    // Don't allow updating createdBy
    delete updates.createdBy;

    const exam = await Exam.findByIdAndUpdate(
      examId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Exam updated successfully.',
      data: exam,
    });
  } catch (error) {
    console.error('Update exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to update exam.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Delete an exam
 * DELETE /api/admin/exams/:examId
 */
const deleteExam = async (req, res) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findByIdAndDelete(examId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found.',
      });
    }

    // Delete all associated questions
    await Question.deleteMany({ examId });

    // Optionally delete all attempts (or keep for records)
    // await ExamAttempt.deleteMany({ examId });

    return res.status(200).json({
      success: true,
      message: 'Exam deleted successfully.',
    });
  } catch (error) {
    console.error('Delete exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to delete exam.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Publish/unpublish an exam
 * PATCH /api/admin/exams/:examId/publish
 */
const togglePublishExam = async (req, res) => {
  try {
    const { examId } = req.params;
    const { isPublished } = req.body;

    const exam = await Exam.findById(examId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found.',
      });
    }

    // Check if exam has questions
    const questionCount = await Question.countDocuments({ examId });
    
    if (isPublished && questionCount === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot publish exam without questions.',
      });
    }

    exam.isPublished = isPublished;
    await exam.save();

    return res.status(200).json({
      success: true,
      message: `Exam ${isPublished ? 'published' : 'unpublished'} successfully.`,
      data: exam,
    });
  } catch (error) {
    console.error('Toggle publish exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to update exam publish status.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Add a question to an exam
 * POST /api/admin/exams/:examId/questions
 */
const addQuestion = async (req, res) => {
  try {
    const { examId } = req.params;
    const { questionText, options, correctOption, marks, explanation, difficulty, topic, order } = req.body;

    // Validation
    if (!questionText || !options || !correctOption || !marks) {
      return res.status(400).json({
        success: false,
        message: 'Missing required question fields.',
      });
    }

    // Verify exam exists
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found.',
      });
    }

    // Create question
    const question = await Question.create({
      examId,
      questionText,
      options,
      correctOption,
      marks,
      explanation,
      difficulty,
      topic,
      order: order || 0,
    });

    return res.status(201).json({
      success: true,
      message: 'Question added successfully.',
      data: question,
    });
  } catch (error) {
    console.error('Add question error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to add question.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Add multiple questions to an exam
 * POST /api/admin/exams/:examId/questions/bulk
 */
const addBulkQuestions = async (req, res) => {
  try {
    const { examId } = req.params;
    const { questions } = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Questions array is required.',
      });
    }

    // Verify exam exists
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found.',
      });
    }

    // Add examId to each question
    const questionsToInsert = questions.map((q, index) => ({
      ...q,
      examId,
      order: q.order !== undefined ? q.order : index,
    }));

    const createdQuestions = await Question.insertMany(questionsToInsert);

    return res.status(201).json({
      success: true,
      message: `${createdQuestions.length} questions added successfully.`,
      data: createdQuestions,
    });
  } catch (error) {
    console.error('Add bulk questions error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to add questions.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Update a question
 * PUT /api/admin/questions/:questionId
 */
const updateQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const updates = req.body;

    // Don't allow updating examId
    delete updates.examId;

    const question = await Question.findByIdAndUpdate(
      questionId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Question updated successfully.',
      data: question,
    });
  } catch (error) {
    console.error('Update question error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to update question.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Delete a question
 * DELETE /api/admin/questions/:questionId
 */
const deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findByIdAndDelete(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Question deleted successfully.',
    });
  } catch (error) {
    console.error('Delete question error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to delete question.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get exam analytics
 * GET /api/admin/exams/:examId/analytics
 */
const getExamAnalytics = async (req, res) => {
  try {
    const { examId } = req.params;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'Exam not found.',
      });
    }

    // Get all attempts for this exam
    const attempts = await ExamAttempt.find({
      examId,
      status: { $in: ['completed', 'auto-submitted'] },
    }).populate('userId', 'name email');

    // Get question analytics
    const questions = await Question.find({ examId });

    const analytics = {
      exam: {
        title: exam.title,
        totalMarks: exam.totalMarks,
        passingMarks: exam.passingMarks,
        ...exam.analytics,
      },
      attempts: {
        total: attempts.length,
        completed: attempts.filter(a => a.status === 'completed').length,
        autoSubmitted: attempts.filter(a => a.status === 'auto-submitted').length,
      },
      scores: {
        highest: exam.analytics.highestScore,
        lowest: exam.analytics.lowestScore,
        average: exam.analytics.averageScore,
      },
      passRate: exam.analytics.passRate,
      questions: {
        total: questions.length,
        byDifficulty: {
          easy: questions.filter(q => q.difficulty === 'easy').length,
          medium: questions.filter(q => q.difficulty === 'medium').length,
          hard: questions.filter(q => q.difficulty === 'hard').length,
        },
      },
      recentAttempts: attempts.slice(0, 10).map(a => ({
        user: a.userId?.name,
        email: a.userId?.email,
        score: a.score,
        percentage: a.percentage,
        submittedAt: a.submittedAt,
        status: a.status,
      })),
    };

    return res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error('Get exam analytics error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get exam analytics.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get all users with their performance
 * GET /api/admin/users
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-__v')
      .populate('badges')
      .sort({ 'stats.averageScore': -1 });

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error('Get all users error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get users.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get user performance details
 * GET /api/admin/users/:userId/performance
 */
const getUserPerformance = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).populate('badges');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Get all attempts by this user
    const attempts = await ExamAttempt.find({
      userId,
      status: { $in: ['completed', 'auto-submitted'] },
    })
    .populate('examId', 'title category difficulty')
    .sort({ createdAt: -1 });

    const performance = {
      user: {
        name: user.name,
        email: user.email,
        stats: user.stats,
        badges: user.badges,
      },
      attempts: attempts.map(a => ({
        exam: a.examId?.title,
        category: a.examId?.category,
        difficulty: a.examId?.difficulty,
        score: a.score,
        percentage: a.percentage,
        isPassed: a.isPassed,
        submittedAt: a.submittedAt,
        status: a.status,
      })),
    };

    return res.status(200).json({
      success: true,
      data: performance,
    });
  } catch (error) {
    console.error('Get user performance error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get user performance.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get admin dashboard statistics
 * GET /api/admin/stats
 */
const getAdminStats = async (req, res) => {
  try {
    // Total users
    const totalUsers = await User.countDocuments();

    // Total exams
    const totalExams = await Exam.countDocuments();

    // Active attempts
    const activeAttempts = await ExamAttempt.countDocuments({ status: 'in-progress' });

    // Completed attempts
    const completedAttempts = await ExamAttempt.find({ 
      status: { $in: ['completed', 'auto-submitted'] } 
    });

    // Calculate average performance
    const avgPerformance = completedAttempts.length > 0
      ? completedAttempts.reduce((sum, a) => sum + a.percentage, 0) / completedAttempts.length
      : 0;

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const recentUsers = await User.countDocuments({ 
      createdAt: { $gte: thirtyDaysAgo } 
    });

    const recentExams = await Exam.countDocuments({ 
      createdAt: { $gte: thirtyDaysAgo } 
    });

    // Calculate growth trends
    const userGrowth = {
      value: `+${recentUsers}`,
      positive: true,
    };

    const examGrowth = {
      value: `+${recentExams}`,
      positive: true,
    };

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalExams,
        activeAttempts,
        avgPerformance: Math.round(avgPerformance * 10) / 10,
        userGrowth,
        examGrowth,
        recentActivity: {
          newUsers: recentUsers,
          newExams: recentExams,
        },
      },
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get admin statistics.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = {
  createExam,
  updateExam,
  deleteExam,
  togglePublishExam,
  addQuestion,
  addBulkQuestions,
  updateQuestion,
  deleteQuestion,
  getExamAnalytics,
  getAllUsers,
  getUserPerformance,
  getAdminStats,
};
