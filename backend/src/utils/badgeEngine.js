const { log } = require('../utils/logger');
const Badge = require('../models/Badge');
const User = require('../models/User');

/**
 * Badge Engine - Automatically awards badges based on user achievements
 */

/**
 * Check and award badges to a user based on their stats
 */
const checkAndAwardBadges = async (userId) => {
  try {
    const user = await User.findById(userId).populate('badges');
    if (!user) return [];

    // Get all active badges
    const allBadges = await Badge.find({ isActive: true });
    
    const newBadges = [];

    for (const badge of allBadges) {
      // Check if user already has this badge
      const hasBadge = user.badges.some(b => b._id.toString() === badge._id.toString());
      if (hasBadge) continue;

      // Check if user qualifies for this badge
      const qualifies = await checkBadgeCondition(user, badge);
      
      if (qualifies) {
        // Award the badge
        user.badges.push(badge._id);
        newBadges.push(badge);
      }
    }

    if (newBadges.length > 0) {
      await user.save();
    }

    return newBadges;
  } catch (error) {
    log.error('Badge checking error:', error);
    return [];
  }
};

/**
 * Check if user meets the condition for a specific badge
 */
const checkBadgeCondition = async (user, badge) => {
  const { type, threshold } = badge.condition;

  switch (type) {
    case 'exams-completed':
      return user.stats.totalExams >= threshold;
    
    case 'exams-passed':
      return user.stats.passedExams >= threshold;
    
    case 'average-score':
      return user.stats.averageScore >= threshold;
    
    case 'perfect-score':
      // Check if user has at least `threshold` number of 100% scores
      const ExamAttempt = require('../models/ExamAttempt');
      const perfectScores = await ExamAttempt.countDocuments({
        userId: user._id,
        percentage: 100,
        status: { $in: ['completed', 'auto-submitted'] },
      });
      return perfectScores >= threshold;
    
    case 'streak-days':
      // Check consecutive days of exam activity
      const streak = await calculateStreak(user._id);
      return streak >= threshold;
    
    case 'fast-completion':
      // Check if user completed an exam in less than threshold seconds
      const fastCompletion = await ExamAttempt.findOne({
        userId: user._id,
        timeSpent: { $lte: threshold },
        status: { $in: ['completed', 'auto-submitted'] },
      });
      return !!fastCompletion;
    
    default:
      return false;
  }
};

/**
 * Calculate user's current streak (consecutive days with exam activity)
 */
const calculateStreak = async (userId) => {
  try {
    const ExamAttempt = require('../models/ExamAttempt');
    
    const attempts = await ExamAttempt.find({
      userId,
      status: { $in: ['completed', 'auto-submitted'] },
    })
    .sort({ createdAt: -1 })
    .select('createdAt');

    if (attempts.length === 0) return 0;

    let streak = 1;
    let previousDate = new Date(attempts[0].createdAt);
    previousDate.setHours(0, 0, 0, 0);

    for (let i = 1; i < attempts.length; i++) {
      const currentDate = new Date(attempts[i].createdAt);
      currentDate.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor((previousDate - currentDate) / (1000 * 60 * 60 * 24));

      if (dayDiff === 1) {
        streak++;
        previousDate = currentDate;
      } else if (dayDiff > 1) {
        break;
      }
    }

    return streak;
  } catch (error) {
    log.error('Streak calculation error:', error);
    return 0;
  }
};

/**
 * Get user's badge statistics
 */
const getBadgeStats = async (userId) => {
  try {
    const user = await User.findById(userId).populate('badges');
    if (!user) return null;

    const badges = user.badges;

    const stats = {
      totalBadges: badges.length,
      common: badges.filter(b => b.rarity === 'common').length,
      rare: badges.filter(b => b.rarity === 'rare').length,
      epic: badges.filter(b => b.rarity === 'epic').length,
      legendary: badges.filter(b => b.rarity === 'legendary').length,
      totalPoints: badges.reduce((sum, b) => sum + (b.points || 0), 0),
    };

    return stats;
  } catch (error) {
    log.error('Badge stats error:', error);
    return null;
  }
};

/**
 * Get available badges user hasn't earned yet with progress
 */
const getAvailableBadges = async (userId) => {
  try {
    const user = await User.findById(userId).populate('badges');
    if (!user) return [];

    const allBadges = await Badge.find({ isActive: true });
    const earnedBadgeIds = user.badges.map(b => b._id.toString());

    const availableBadges = [];

    for (const badge of allBadges) {
      if (!earnedBadgeIds.includes(badge._id.toString())) {
        const progress = await getBadgeProgress(user, badge);
        availableBadges.push({
          ...badge.toObject(),
          progress,
        });
      }
    }

    return availableBadges;
  } catch (error) {
    log.error('Available badges error:', error);
    return [];
  }
};

/**
 * Calculate progress towards a badge
 */
const getBadgeProgress = async (user, badge) => {
  const { type, threshold } = badge.condition;
  let current = 0;

  switch (type) {
    case 'exams-completed':
      current = user.stats.totalExams;
      break;
    
    case 'exams-passed':
      current = user.stats.passedExams;
      break;
    
    case 'average-score':
      current = user.stats.averageScore;
      break;
    
    case 'perfect-score':
      const ExamAttempt = require('../models/ExamAttempt');
      current = await ExamAttempt.countDocuments({
        userId: user._id,
        percentage: 100,
        status: { $in: ['completed', 'auto-submitted'] },
      });
      break;
    
    case 'streak-days':
      current = await calculateStreak(user._id);
      break;
    
    default:
      current = 0;
  }

  const percentage = Math.min(100, (current / threshold) * 100);

  return {
    current,
    required: threshold,
    percentage: parseFloat(percentage.toFixed(2)),
  };
};

/**
 * Initialize default badges in the database
 */
const initializeDefaultBadges = async () => {
  try {
    // Check if database is connected
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      log.info('⚠️ Database not connected, skipping badge initialization');
      return;
    }

    const defaultBadges = [
      {
        name: 'First Step',
        description: 'Complete your first exam',
        icon: '🎯',
        type: 'exam-count',
        condition: {
          type: 'exams-completed',
          threshold: 1,
          description: 'Complete 1 exam',
        },
        rarity: 'common',
        color: '#10B981',
        points: 10,
      },
      {
        name: 'Novice Scholar',
        description: 'Complete 5 exams',
        icon: '📚',
        type: 'exam-count',
        condition: {
          type: 'exams-completed',
          threshold: 5,
          description: 'Complete 5 exams',
        },
        rarity: 'common',
        color: '#3B82F6',
        points: 25,
      },
      {
        name: 'Expert',
        description: 'Complete 20 exams',
        icon: '🎓',
        type: 'exam-count',
        condition: {
          type: 'exams-completed',
          threshold: 20,
          description: 'Complete 20 exams',
        },
        rarity: 'rare',
        color: '#8B5CF6',
        points: 100,
      },
      {
        name: 'High Achiever',
        description: 'Maintain an average score above 80%',
        icon: '⭐',
        type: 'score',
        condition: {
          type: 'average-score',
          threshold: 80,
          description: 'Average score ≥ 80%',
        },
        rarity: 'rare',
        color: '#F59E0B',
        points: 75,
      },
      {
        name: 'Perfect Score',
        description: 'Score 100% in an exam',
        icon: '💯',
        type: 'perfect',
        condition: {
          type: 'perfect-score',
          threshold: 1,
          description: 'Score 100% once',
        },
        rarity: 'epic',
        color: '#EF4444',
        points: 150,
      },
      {
        name: 'Perfectionist',
        description: 'Score 100% in 5 exams',
        icon: '🏆',
        type: 'perfect',
        condition: {
          type: 'perfect-score',
          threshold: 5,
          description: 'Score 100% in 5 exams',
        },
        rarity: 'legendary',
        color: '#EC4899',
        points: 500,
      },
      {
        name: 'Consistent Performer',
        description: 'Pass 10 exams',
        icon: '✅',
        type: 'exam-count',
        condition: {
          type: 'exams-passed',
          threshold: 10,
          description: 'Pass 10 exams',
        },
        rarity: 'rare',
        color: '#14B8A6',
        points: 100,
      },
      {
        name: 'Week Warrior',
        description: 'Complete exams for 7 consecutive days',
        icon: '🔥',
        type: 'streak',
        condition: {
          type: 'streak-days',
          threshold: 7,
          description: '7-day streak',
        },
        rarity: 'epic',
        color: '#F97316',
        points: 200,
      },
      // --- New badges ---
      {
        name: 'Scholar',
        description: 'Complete 10 exams',
        icon: '🧑‍🎓',
        type: 'exam-count',
        condition: {
          type: 'exams-completed',
          threshold: 10,
          description: 'Complete 10 exams',
        },
        rarity: 'common',
        color: '#6366F1',
        points: 50,
      },
      {
        name: 'Marathon Runner',
        description: 'Complete 50 exams',
        icon: '🏃',
        type: 'exam-count',
        condition: {
          type: 'exams-completed',
          threshold: 50,
          description: 'Complete 50 exams',
        },
        rarity: 'epic',
        color: '#A855F7',
        points: 250,
      },
      {
        name: 'Centurion',
        description: 'Complete 100 exams',
        icon: '🛡️',
        type: 'exam-count',
        condition: {
          type: 'exams-completed',
          threshold: 100,
          description: 'Complete 100 exams',
        },
        rarity: 'legendary',
        color: '#EAB308',
        points: 1000,
      },
      {
        name: 'Honor Roll',
        description: 'Maintain an average score above 90%',
        icon: '🌟',
        type: 'score',
        condition: {
          type: 'average-score',
          threshold: 90,
          description: 'Average score ≥ 90%',
        },
        rarity: 'epic',
        color: '#F59E0B',
        points: 150,
      },
      {
        name: 'Speed Demon',
        description: 'Complete an exam in under 5 minutes',
        icon: '⚡',
        type: 'speed',
        condition: {
          type: 'fast-completion',
          threshold: 300,
          description: 'Finish an exam in ≤ 300 seconds',
        },
        rarity: 'rare',
        color: '#FACC15',
        points: 75,
      },
      {
        name: 'Flawless',
        description: 'Score 100% in 3 exams',
        icon: '💎',
        type: 'perfect',
        condition: {
          type: 'perfect-score',
          threshold: 3,
          description: 'Score 100% in 3 exams',
        },
        rarity: 'rare',
        color: '#38BDF8',
        points: 300,
      },
      {
        name: 'Dedicated',
        description: 'Complete exams for 3 consecutive days',
        icon: '📅',
        type: 'streak',
        condition: {
          type: 'streak-days',
          threshold: 3,
          description: '3-day streak',
        },
        rarity: 'common',
        color: '#FB923C',
        points: 50,
      },
      {
        name: 'Month Warrior',
        description: 'Complete exams for 30 consecutive days',
        icon: '🗓️',
        type: 'streak',
        condition: {
          type: 'streak-days',
          threshold: 30,
          description: '30-day streak',
        },
        rarity: 'legendary',
        color: '#EF4444',
        points: 500,
      },
      {
        name: 'Tenacious',
        description: 'Pass 25 exams',
        icon: '💪',
        type: 'exam-count',
        condition: {
          type: 'exams-passed',
          threshold: 25,
          description: 'Pass 25 exams',
        },
        rarity: 'epic',
        color: '#4ADE80',
        points: 200,
      },
      {
        name: 'Champion',
        description: 'Pass 50 exams',
        icon: '🥇',
        type: 'exam-count',
        condition: {
          type: 'exams-passed',
          threshold: 50,
          description: 'Pass 50 exams',
        },
        rarity: 'legendary',
        color: '#F59E0B',
        points: 750,
      },
    ];

    for (const badgeData of defaultBadges) {
      await Badge.findOneAndUpdate(
        { name: badgeData.name },
        badgeData,
        { upsert: true, new: true }
      );
    }

    log.info('✅ Default badges initialized');
  } catch (error) {
    log.error('❌ Failed to initialize badges:', error);
  }
};

module.exports = {
  checkAndAwardBadges,
  getBadgeStats,
  getAvailableBadges,
  calculateStreak,
  initializeDefaultBadges,
};
