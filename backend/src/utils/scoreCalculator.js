const { log } = require('../utils/logger');
const Question = require('../models/Question');

/**
 * Calculate score for an exam attempt
 * Handles negative marking if configured
 */
const calculateScore = async (answers, exam) => {
  try {
    let totalScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;

    // Get all questions for this exam
    const questionIds = answers.map(a => a.questionId);
    const questions = await Question.find({ _id: { $in: questionIds } });
    
    // Create a map for quick lookup
    const questionMap = {};
    questions.forEach(q => {
      questionMap[q._id.toString()] = q;
    });

    // Calculate score for each answer
    const processedAnswers = answers.map(answer => {
      const question = questionMap[answer.questionId.toString()];
      
      if (!question) {
        return {
          ...answer,
          isCorrect: false,
          marksAwarded: 0,
        };
      }

      // Check if skipped
      if (!answer.selectedOption) {
        skippedCount++;
        return {
          ...answer,
          isCorrect: false,
          marksAwarded: 0,
        };
      }

      // Check if correct
      const isCorrect = answer.selectedOption === question.correctOption;
      let marksAwarded = 0;

      if (isCorrect) {
        correctCount++;
        marksAwarded = question.marks;
      } else {
        wrongCount++;
        // Apply negative marking if enabled
        if (exam.negativeMarking.enabled) {
          marksAwarded = -exam.negativeMarking.marksPerWrong;
        }
      }

      totalScore += marksAwarded;

      return {
        ...answer,
        isCorrect,
        marksAwarded,
      };
    });

    // Ensure score doesn't go below 0
    totalScore = Math.max(0, totalScore);

    // Calculate percentage
    const percentage = exam.totalMarks > 0 ? (totalScore / exam.totalMarks) * 100 : 0;

    return {
      score: totalScore,
      percentage: parseFloat(percentage.toFixed(2)),
      correctAnswers: correctCount,
      wrongAnswers: wrongCount,
      skippedQuestions: skippedCount,
      totalQuestions: answers.length,
      processedAnswers,
    };
  } catch (error) {
    log.error('Score calculation error:', error);
    throw new Error('Failed to calculate score');
  }
};

/**
 * Determine if user passed the exam
 */
const isPassed = (score, exam) => {
  return score >= exam.passingMarks;
};

/**
 * Calculate rank among all attempts for an exam
 */
const calculateRank = async (attemptId, examId) => {
  try {
    const ExamAttempt = require('../models/ExamAttempt');
    
    const currentAttempt = await ExamAttempt.findById(attemptId);
    if (!currentAttempt) return null;

    // Count how many attempts have a higher score
    const higherScoreCount = await ExamAttempt.countDocuments({
      examId,
      score: { $gt: currentAttempt.score },
      status: { $in: ['completed', 'auto-submitted'] },
    });

    return higherScoreCount + 1;
  } catch (error) {
    log.error('Rank calculation error:', error);
    return null;
  }
};

/**
 * Get percentile for a score
 */
const calculatePercentile = async (score, examId) => {
  try {
    const ExamAttempt = require('../models/ExamAttempt');
    
    const totalAttempts = await ExamAttempt.countDocuments({
      examId,
      status: { $in: ['completed', 'auto-submitted'] },
    });

    if (totalAttempts === 0) return 100;

    const lowerScoreCount = await ExamAttempt.countDocuments({
      examId,
      score: { $lt: score },
      status: { $in: ['completed', 'auto-submitted'] },
    });

    const percentile = (lowerScoreCount / totalAttempts) * 100;
    return parseFloat(percentile.toFixed(2));
  } catch (error) {
    log.error('Percentile calculation error:', error);
    return null;
  }
};

/**
 * Generate performance feedback based on score
 */
const generateFeedback = (percentage, isPassed) => {
  if (percentage >= 90) {
    return 'Excellent! Outstanding performance!';
  } else if (percentage >= 75) {
    return 'Great job! Very good performance!';
  } else if (percentage >= 60) {
    return 'Good work! You passed the exam.';
  } else if (percentage >= 40) {
    return isPassed ? 'You passed! Keep practicing to improve.' : 'Almost there! Keep studying and try again.';
  } else {
    return 'Don\'t give up! Review the material and try again.';
  }
};

module.exports = {
  calculateScore,
  isPassed,
  calculateRank,
  calculatePercentile,
  generateFeedback,
};
