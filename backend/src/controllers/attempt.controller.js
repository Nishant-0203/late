const { log } = require('../utils/logger');
const ExamAttempt = require('../models/ExamAttempt');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const { calculateScore, isPassed, calculateRank, generateFeedback } = require('../utils/scoreCalculator');
const { checkAndAwardBadges } = require('../utils/badgeEngine');

/**
 * Attempt Controller - Handles exam attempt operations
 */

/**
 * Start an exam attempt
 * POST /api/attempts/start/:examId
 */
const startExam = async (req, res) => {
  try {
    const { examId } = req.params;
    const userId = req.auth.userId;

    // Exam is already validated by middleware
    const exam = req.exam;

    // Check for existing in-progress attempt
    const existingAttempt = await ExamAttempt.findOne({
      userId,
      examId,
      status: 'in-progress',
    });

    if (existingAttempt) {
      return res.status(400).json({
        success: false,
        message: 'You already have an in-progress attempt for this exam.',
        attemptId: existingAttempt._id,
      });
    }

    // Get all questions for this exam
    const questions = await Question.find({ examId }).select('-correctOption -explanation -analytics').sort({ order: 1 });

    if (questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'This exam has no questions.',
      });
    }

    // Shuffle questions if enabled
    let finalQuestions = [...questions];
    if (exam.settings.shuffleQuestions) {
      finalQuestions = shuffleArray(finalQuestions);
    }

    // Shuffle options if enabled
    if (exam.settings.shuffleOptions) {
      finalQuestions = finalQuestions.map(q => {
        const optionsArray = [
          { key: 'A', value: q.options.A },
          { key: 'B', value: q.options.B },
          { key: 'C', value: q.options.C },
          { key: 'D', value: q.options.D },
        ];
        const shuffled = shuffleArray(optionsArray);
        
        return {
          ...q.toObject(),
          options: {
            A: shuffled[0].value,
            B: shuffled[1].value,
            C: shuffled[2].value,
            D: shuffled[3].value,
          },
          // Map correct option to new position (internal use only)
          _originalCorrect: q.correctOption,
        };
      });
    }

    // Create exam attempt
    const attempt = await ExamAttempt.create({
      userId,
      examId,
      totalQuestions: questions.length,
      answers: finalQuestions.map(q => ({
        questionId: q._id,
        selectedOption: null,
        isCorrect: false,
        marksAwarded: 0,
        timeTaken: 0,
      })),
      startedAt: new Date(),
    });

    // Update exam analytics
    exam.analytics.totalAttempts += 1;
    await exam.save();

    return res.status(201).json({
      success: true,
      message: 'Exam started successfully.',
      data: {
        attempt: {
          _id: attempt._id,
          answers: attempt.answers,
          violations: attempt.violations || [],
          startedAt: attempt.startedAt,
        },
        exam: {
          id: exam._id,
          title: exam.title,
          description: exam.description,
          duration: exam.duration,
          totalMarks: exam.totalMarks,
          passingMarks: exam.passingMarks,
          negativeMarking: exam.negativeMarking,
          instructions: exam.instructions,
          settings: exam.settings,
        },
        questions: finalQuestions.map(q => ({
          _id: q._id,
          questionText: q.questionText,
          options: q.options,
          marks: q.marks,
        })),
        startedAt: attempt.startedAt,
        expiresAt: new Date(attempt.startedAt.getTime() + exam.duration * 60 * 1000),
      },
    });
  } catch (error) {
    log.error('Start exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to start exam.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Save answer for a question (auto-save)
 * PUT /api/attempts/:attemptId/answer
 */
const saveAnswer = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { questionId, selectedOption } = req.body;

    const attempt = req.attempt; // From middleware

    // Check if attempt is in progress
    if (attempt.status !== 'in-progress') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update a submitted exam.',
      });
    }

    // Find the answer index
    const answerIndex = attempt.answers.findIndex(
      a => a.questionId.toString() === questionId.toString()
    );

    if (answerIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Question not found in this attempt.',
      });
    }

    // Update the answer
    attempt.answers[answerIndex].selectedOption = selectedOption;
    await attempt.save();

    return res.status(200).json({
      success: true,
      message: 'Answer saved successfully.',
    });
  } catch (error) {
    log.error('Save answer error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to save answer.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Submit exam attempt
 * POST /api/attempts/:attemptId/submit
 */
const submitExam = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.auth.userId;

    const attempt = await ExamAttempt.findById(attemptId).populate('examId userId');
    
    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Exam attempt not found.',
      });
    }

    // Verify ownership
    if (attempt.userId._id.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access.',
      });
    }

    // Check if already submitted
    if (attempt.status !== 'in-progress') {
      return res.status(400).json({
        success: false,
        message: 'Exam already submitted.',
      });
    }

    const exam = attempt.examId;

    // Check if exam time has expired
    const now = new Date();
    const examEndTime = new Date(attempt.startedAt.getTime() + exam.duration * 60 * 1000);
    const isAutoSubmit = now > examEndTime;

    // Calculate score
    const scoreResult = await calculateScore(attempt.answers, exam);

    // Update attempt with calculated results
    attempt.answers = scoreResult.processedAnswers;
    attempt.score = scoreResult.score;
    attempt.percentage = scoreResult.percentage;
    attempt.correctAnswers = scoreResult.correctAnswers;
    attempt.wrongAnswers = scoreResult.wrongAnswers;
    attempt.skippedQuestions = scoreResult.skippedQuestions;
    attempt.isPassed = isPassed(scoreResult.score, exam);
    attempt.feedback = generateFeedback(scoreResult.percentage, attempt.isPassed);
    
    // Submit the attempt
    await attempt.submit(isAutoSubmit);

    // Calculate rank
    const rank = await calculateRank(attempt._id, exam._id);
    attempt.rank = rank;
    await attempt.save();

    // Update exam analytics
    await exam.updateAnalytics(scoreResult.score);

    // Update user stats
    await attempt.userId.updateStatsAfterExam(attempt, exam);

    // Check and award badges
    const newBadges = await checkAndAwardBadges(userId);

    // Update question analytics
    for (const answer of attempt.answers) {
      const question = await Question.findById(answer.questionId);
      if (question) {
        await question.updateAnalytics(
          answer.isCorrect,
          !answer.selectedOption
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Exam submitted successfully.',
      data: {
        attemptId: attempt._id,
        score: attempt.score,
        percentage: attempt.percentage,
        totalMarks: exam.totalMarks,
        passingMarks: exam.passingMarks,
        isPassed: attempt.isPassed,
        correctAnswers: attempt.correctAnswers,
        wrongAnswers: attempt.wrongAnswers,
        skippedQuestions: attempt.skippedQuestions,
        totalQuestions: attempt.totalQuestions,
        rank: attempt.rank,
        feedback: attempt.feedback,
        timeSpent: attempt.timeSpent,
        status: attempt.status,
        newBadges: newBadges.map(b => ({
          name: b.name,
          description: b.description,
          icon: b.icon,
        })),
      },
    });
  } catch (error) {
    log.error('Submit exam error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to submit exam.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get attempt result
 * GET /api/attempts/:attemptId/result
 */
const getAttemptResult = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.auth.userId;

    const attempt = await ExamAttempt.findById(attemptId)
      .populate('examId', 'title description totalMarks passingMarks settings')
      .populate({
        path: 'answers.questionId',
        select: 'questionText options correctOption explanation marks',
      });
    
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
        message: 'Unauthorized access.',
      });
    }

    // Check if submitted
    if (attempt.status === 'in-progress') {
      return res.status(400).json({
        success: false,
        message: 'Exam is still in progress.',
      });
    }

    // Check if exam allows viewing results
    const exam = attempt.examId;
    if (!exam.settings.showResultImmediately) {
      return res.status(403).json({
        success: false,
        message: 'Results are not available yet.',
      });
    }

    // Prepare result data
    const result = {
      exam: {
        title: exam.title,
        description: exam.description,
        totalMarks: exam.totalMarks,
        passingMarks: exam.passingMarks,
      },
      score: attempt.score,
      percentage: attempt.percentage,
      isPassed: attempt.isPassed,
      correctAnswers: attempt.correctAnswers,
      wrongAnswers: attempt.wrongAnswers,
      skippedQuestions: attempt.skippedQuestions,
      totalQuestions: attempt.totalQuestions,
      rank: attempt.rank,
      feedback: attempt.feedback,
      timeSpent: attempt.timeSpent,
      submittedAt: attempt.submittedAt,
      status: attempt.status,
    };

    // Include answers if review is allowed
    if (exam.settings.allowReview) {
      result.answers = attempt.answers.map(a => ({
        question: a.questionId.questionText,
        options: a.questionId.options,
        selectedOption: a.selectedOption,
        correctOption: a.questionId.correctOption,
        isCorrect: a.isCorrect,
        marksAwarded: a.marksAwarded,
        explanation: a.questionId.explanation,
      }));
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    log.error('Get attempt result error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get result.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get user's attempt history
 * GET /api/attempts/history
 */
const getAttemptHistory = async (req, res) => {
  try {
    const userId = req.auth.userId;
    const { examId, limit = 10, page = 1 } = req.query;

    const query = {
      userId,
      status: { $in: ['completed', 'auto-submitted'] },
    };

    if (examId) {
      query.examId = examId;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const attempts = await ExamAttempt.find(query)
      .populate('examId', 'title category difficulty totalMarks')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await ExamAttempt.countDocuments(query);

    return res.status(200).json({
      success: true,
      data: attempts.map(a => ({
        id: a._id,
        exam: {
          id: a.examId._id,
          title: a.examId.title,
          category: a.examId.category,
          difficulty: a.examId.difficulty,
          totalMarks: a.examId.totalMarks,
        },
        score: a.score,
        percentage: a.percentage,
        isPassed: a.isPassed,
        rank: a.rank,
        submittedAt: a.submittedAt,
        status: a.status,
      })),
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    log.error('Get attempt history error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get attempt history.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Resume an existing exam attempt
 * GET /api/attempts/resume/:attemptId
 */
const resumeAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.auth.userId;

    // Get the attempt
    const attempt = await ExamAttempt.findOne({
      _id: attemptId,
      userId,
      status: 'in-progress',
    }).populate('examId');

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Attempt not found or already completed.',
      });
    }

    const exam = attempt.examId;

    // Get questions (without answers)
    const questions = await Question.find({ examId: exam._id })
      .select('-correctOption -explanation -analytics')
      .sort({ order: 1 });

    // Calculate time remaining
    const elapsedTime = Math.floor((Date.now() - attempt.startedAt.getTime()) / 1000);
    const timeRemaining = Math.max(0, exam.duration * 60 - elapsedTime);

    return res.status(200).json({
      success: true,
      message: 'Attempt resumed successfully.',
      data: {
        attempt: {
          _id: attempt._id,
          answers: attempt.answers,
          violations: attempt.violations,
          startedAt: attempt.startedAt,
        },
        exam: {
          id: exam._id,
          title: exam.title,
          description: exam.description,
          duration: exam.duration,
          totalMarks: exam.totalMarks,
          passingMarks: exam.passingMarks,
          negativeMarking: exam.negativeMarking,
          instructions: exam.instructions,
          settings: exam.settings,
        },
        questions: questions.map(q => ({
          _id: q._id,
          questionText: q.questionText,
          options: q.options,
          marks: q.marks,
        })),
        timeRemaining,
      },
    });
  } catch (error) {
    log.error('Resume attempt error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to resume attempt.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// Helper function to shuffle array
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

module.exports = {
  startExam,
  saveAnswer,
  submitExam,
  getAttemptResult,
  getAttemptHistory,
  resumeAttempt,
};
