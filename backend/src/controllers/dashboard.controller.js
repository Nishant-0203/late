const User = require('../models/User');
const ExamAttempt = require('../models/ExamAttempt');
const Exam = require('../models/Exam');
const { getBadgeStats, getAvailableBadges } = require('../utils/badgeEngine');

/**
 * Dashboard Controller - Handles user dashboard and analytics
 */

/**
 * Get user dashboard data
 * GET /api/dashboard
 */
const getDashboard = async (req, res) => {
  try {
    const userId = req.auth.userId;

    // Get user with badges
    const user = await User.findById(userId).populate('badges');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Get all user's attempts
    const allAttempts = await ExamAttempt.find({
      userId,
      status: { $in: ['completed', 'auto-submitted'] },
    }).populate('examId', 'title category difficulty startTime');

    // Get in-progress attempt
    const inProgressAttempt = await ExamAttempt.findOne({
      userId,
      status: 'in-progress',
    }).populate('examId', 'title duration');

    // Get upcoming exams
    const now = new Date();
    const upcomingExams = await Exam.find({
      isPublished: true,
      startTime: { $gt: now },
    })
    .sort({ startTime: 1 })
    .limit(5)
    .select('title description startTime endTime category difficulty');

    // Calculate stats
    const totalExamsAttempted = allAttempts.length;
    const passedExams = allAttempts.filter(a => a.isPassed).length;
    const failedExams = allAttempts.filter(a => !a.isPassed).length;

    // Recent exams (last 5)
    const recentExams = allAttempts.slice(0, 5).map(a => ({
      id: a._id,
      title: a.examId?.title,
      category: a.examId?.category,
      difficulty: a.examId?.difficulty,
      score: a.score,
      percentage: a.percentage,
      isPassed: a.isPassed,
      submittedAt: a.submittedAt,
    }));

    // Scores over time (for graph) - last 10 attempts
    const scoresOverTime = allAttempts.slice(0, 10).reverse().map(a => ({
      date: a.submittedAt,
      score: a.percentage,
      examTitle: a.examId?.title,
    }));

    // Category-wise performance
    const categoryPerformance = {};
    allAttempts.forEach(a => {
      const category = a.examId?.category || 'other';
      if (!categoryPerformance[category]) {
        categoryPerformance[category] = {
          total: 0,
          passed: 0,
          totalScore: 0,
        };
      }
      categoryPerformance[category].total += 1;
      if (a.isPassed) categoryPerformance[category].passed += 1;
      categoryPerformance[category].totalScore += a.percentage;
    });

    // Calculate average for each category
    Object.keys(categoryPerformance).forEach(category => {
      const data = categoryPerformance[category];
      categoryPerformance[category].averageScore = (data.totalScore / data.total).toFixed(2);
      categoryPerformance[category].passRate = ((data.passed / data.total) * 100).toFixed(2);
    });

    // Get badge stats
    const badgeStats = await getBadgeStats(userId);

    // Get available badges
    const availableBadges = await getAvailableBadges(userId);

    const dashboard = {
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
      stats: {
        totalExamsAttempted,
        passedExams,
        failedExams,
        averageScore: user.stats.averageScore.toFixed(2),
        highestScore: user.stats.highestScore,
        successRate: parseFloat(user.successRate),
      },
      recentExams,
      scoresOverTime,
      categoryPerformance,
      upcomingExams: upcomingExams.map(e => ({
        id: e._id,
        title: e.title,
        description: e.description,
        category: e.category,
        difficulty: e.difficulty,
        startTime: e.startTime,
        endTime: e.endTime,
      })),
      inProgressAttempt: inProgressAttempt ? {
        id: inProgressAttempt._id,
        examTitle: inProgressAttempt.examId?.title,
        startedAt: inProgressAttempt.startedAt,
        duration: inProgressAttempt.examId?.duration,
      } : null,
      badges: {
        earned: user.badges.map(b => ({
          name: b.name,
          description: b.description,
          icon: b.icon,
          rarity: b.rarity,
          points: b.points,
        })),
        stats: badgeStats,
        available: availableBadges.slice(0, 5).map(b => ({
          name: b.name,
          description: b.description,
          icon: b.icon,
          rarity: b.rarity,
          progress: b.progress,
        })),
      },
    };

    return res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get user's detailed statistics
 * GET /api/dashboard/stats
 */
const getDetailedStats = async (req, res) => {
  try {
    const userId = req.auth.userId;

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Get all attempts
    const attempts = await ExamAttempt.find({
      userId,
      status: { $in: ['completed', 'auto-submitted'] },
    }).populate('examId', 'category difficulty');

    // Calculate detailed stats
    const stats = {
      overall: {
        totalAttempts: user.stats.totalExams,
        passed: user.stats.passedExams,
        failed: user.stats.failedExams,
        averageScore: user.stats.averageScore.toFixed(2),
        highestScore: user.stats.highestScore,
        lowestScore: user.stats.lowestScore,
        successRate: parseFloat(user.successRate),
      },
      byDifficulty: {},
      byCategory: {},
      monthly: {},
    };

    // Stats by difficulty
    ['easy', 'medium', 'hard', 'expert'].forEach(diff => {
      const diffAttempts = attempts.filter(a => a.examId?.difficulty === diff);
      if (diffAttempts.length > 0) {
        stats.byDifficulty[diff] = {
          total: diffAttempts.length,
          passed: diffAttempts.filter(a => a.isPassed).length,
          averageScore: (diffAttempts.reduce((sum, a) => sum + a.percentage, 0) / diffAttempts.length).toFixed(2),
        };
      }
    });

    // Stats by category
    const categories = [...new Set(attempts.map(a => a.examId?.category).filter(Boolean))];
    categories.forEach(cat => {
      const catAttempts = attempts.filter(a => a.examId?.category === cat);
      stats.byCategory[cat] = {
        total: catAttempts.length,
        passed: catAttempts.filter(a => a.isPassed).length,
        averageScore: (catAttempts.reduce((sum, a) => sum + a.percentage, 0) / catAttempts.length).toFixed(2),
      };
    });

    // Monthly stats (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const recentAttempts = attempts.filter(a => new Date(a.submittedAt) >= sixMonthsAgo);
    
    recentAttempts.forEach(a => {
      const month = new Date(a.submittedAt).toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!stats.monthly[month]) {
        stats.monthly[month] = {
          attempts: 0,
          passed: 0,
          totalScore: 0,
        };
      }
      stats.monthly[month].attempts += 1;
      if (a.isPassed) stats.monthly[month].passed += 1;
      stats.monthly[month].totalScore += a.percentage;
    });

    // Calculate averages for monthly
    Object.keys(stats.monthly).forEach(month => {
      const data = stats.monthly[month];
      stats.monthly[month].averageScore = (data.totalScore / data.attempts).toFixed(2);
    });

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get detailed stats error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get detailed statistics.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Get user's badges
 * GET /api/dashboard/badges
 */
const getUserBadges = async (req, res) => {
  try {
    const userId = req.auth.userId;

    const user = await User.findById(userId).populate('badges');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const badgeStats = await getBadgeStats(userId);
    const availableBadges = await getAvailableBadges(userId);

    return res.status(200).json({
      success: true,
      data: {
        earned: user.badges,
        stats: badgeStats,
        available: availableBadges,
      },
    });
  } catch (error) {
    console.error('Get user badges error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get badges.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = {
  getDashboard,
  getDetailedStats,
  getUserBadges,
};
