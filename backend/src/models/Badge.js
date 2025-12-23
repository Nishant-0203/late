const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  // Badge details
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  
  description: {
    type: String,
    required: true,
    trim: true,
  },
  
  icon: {
    type: String, // emoji or icon name
    required: true,
  },
  
  // Badge type
  type: {
    type: String,
    enum: ['exam-count', 'score', 'streak', 'speed', 'perfect', 'special'],
    required: true,
  },
  
  // Condition to earn this badge
  condition: {
    type: {
      type: String,
      enum: ['exams-completed', 'exams-passed', 'average-score', 'perfect-score', 'streak-days', 'fast-completion'],
      required: true,
    },
    threshold: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
  },
  
  // Rarity
  rarity: {
    type: String,
    enum: ['common', 'rare', 'epic', 'legendary'],
    default: 'common',
  },
  
  // Badge color (for UI)
  color: {
    type: String,
    default: '#3B82F6',
  },
  
  // Points awarded
  points: {
    type: Number,
    default: 10,
  },
  
  // Active status
  isActive: {
    type: Boolean,
    default: true,
  },
  
}, {
  timestamps: true,
});

// Index for faster queries
badgeSchema.index({ type: 1, isActive: 1 });

const Badge = mongoose.model('Badge', badgeSchema);

module.exports = Badge;
