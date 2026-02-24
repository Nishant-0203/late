const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Clerk user ID (primary identifier)
  clerkUserId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  
  // Basic user info (synced from Clerk)
  name: {
    type: String,
    required: true,
    trim: true,
  },
  
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  
  // Role stored in Clerk publicMetadata, mirrored here for queries
  role: {
    type: String,
    enum: ['admin', 'user'],
    default: 'user',
  },
  
  // User badges
  badges: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Badge',
  }],
  
  // User statistics
  stats: {
    totalExams: {
      type: Number,
      default: 0,
    },
    passedExams: {
      type: Number,
      default: 0,
    },
    failedExams: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0,
    },
    totalMarksObtained: {
      type: Number,
      default: 0,
    },
    totalMarksPossible: {
      type: Number,
      default: 0,
    },
    highestScore: {
      type: Number,
      default: 0,
    },
    lowestScore: {
      type: Number,
      default: null,
    },
  },
  
  // Activity tracking
  lastActive: {
    type: Date,
    default: Date.now,
  },
  
  // Preferences
  preferences: {
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    examReminders: {
      type: Boolean,
      default: true,
    },
  },
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes for performance optimization (clerkUserId and email already have unique indexes from field definitions)
userSchema.index({ role: 1 });
userSchema.index({ 'stats.averageScore': -1 }); // For leaderboard queries
userSchema.index({ 'stats.totalExams': -1 }); // For sorting by activity
userSchema.index({ lastActive: -1 }); // For active users queries

// Virtual for success rate
userSchema.virtual('successRate').get(function() {
  if (!this.stats || this.stats.totalExams === 0) return 0;
  return parseFloat(((this.stats.passedExams / this.stats.totalExams) * 100).toFixed(2));
});

// Update last active
userSchema.methods.updateLastActive = function() {
  this.lastActive = Date.now();
  return this.save();
};

// Update stats after exam attempt
userSchema.methods.updateStatsAfterExam = async function(examAttempt, exam) {
  const passed = examAttempt.score >= (exam.passingMarks || exam.totalMarks * 0.4);
  
  this.stats.totalExams += 1;
  if (passed) {
    this.stats.passedExams += 1;
  } else {
    this.stats.failedExams += 1;
  }
  
  this.stats.totalMarksObtained += examAttempt.score;
  this.stats.totalMarksPossible += exam.totalMarks;
  this.stats.averageScore = this.stats.totalMarksObtained / this.stats.totalMarksPossible * 100;
  
  if (examAttempt.score > this.stats.highestScore) {
    this.stats.highestScore = examAttempt.score;
  }
  
  if (this.stats.lowestScore === null || examAttempt.score < this.stats.lowestScore) {
    this.stats.lowestScore = examAttempt.score;
  }
  
  return this.save();
};

const User = mongoose.model('User', userSchema);

module.exports = User;
