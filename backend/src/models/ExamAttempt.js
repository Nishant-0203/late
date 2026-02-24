const mongoose = require('mongoose');

const examAttemptSchema = new mongoose.Schema({
  // References
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
    index: true,
  },
  
  // User's answers
  // Array of { questionId, selectedOption, isCorrect, marksAwarded }
  answers: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    selectedOption: {
      type: String,
      enum: ['A', 'B', 'C', 'D', null],
      default: null,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    marksAwarded: {
      type: Number,
      default: 0,
    },
    timeTaken: {
      type: Number, // in seconds
      default: 0,
    },
  }],
  
  // Scoring
  score: {
    type: Number,
    default: 0,
  },
  
  percentage: {
    type: Number,
    default: 0,
  },
  
  totalQuestions: {
    type: Number,
    required: true,
  },
  
  correctAnswers: {
    type: Number,
    default: 0,
  },
  
  wrongAnswers: {
    type: Number,
    default: 0,
  },
  
  skippedQuestions: {
    type: Number,
    default: 0,
  },
  
  // Timing
  startedAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
  
  submittedAt: {
    type: Date,
  },
  
  timeSpent: {
    type: Number, // in seconds
    default: 0,
  },
  
  // Status
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'auto-submitted'],
    default: 'in-progress',
  },
  
  // Proctoring data
  proctoring: {
    tabSwitchCount: {
      type: Number,
      default: 0,
    },
    tabSwitchTimestamps: [{
      type: Date,
    }],
    fullscreenExitCount: {
      type: Number,
      default: 0,
    },
    fullscreenExitTimestamps: [{
      type: Date,
    }],
    copyPasteAttempts: {
      type: Number,
      default: 0,
    },
    violations: [{
      type: {
        type: String,
        enum: ['tab-switch', 'fullscreen-exit', 'copy-paste', 'time-expired', 'TAB_SWITCH', 'TAB_BLUR', 'FULLSCREEN_EXIT', 'COPY_PASTE'],
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
      message: String,
    }],
    warningsIssued: {
      type: Number,
      default: 0,
    },
    autoSubmitted: {
      type: Boolean,
      default: false,
    },
    autoSubmitReason: {
      type: String,
    },
  },
  
  // Result metadata
  rank: {
    type: Number,
  },
  
  isPassed: {
    type: Boolean,
    default: false,
  },
  
  feedback: {
    type: String,
  },
  
}, {
  timestamps: true,
});

// Compound index for user exam attempts
examAttemptSchema.index({ userId: 1, examId: 1, createdAt: -1 });
examAttemptSchema.index({ examId: 1, score: -1 });
// Additional indexes for performance
examAttemptSchema.index({ userId: 1, status: 1 }); // For finding user's active attempts
examAttemptSchema.index({ userId: 1, createdAt: -1 }); // For user's recent attempts
examAttemptSchema.index({ examId: 1, status: 1 }); // For exam analytics
examAttemptSchema.index({ status: 1 }); // For filtering by status
examAttemptSchema.index({ score: -1 }); // For leaderboard queries
examAttemptSchema.index({ percentage: -1 }); // For top performers

// Check if attempt is still in progress
examAttemptSchema.virtual('isInProgress').get(function() {
  return this.status === 'in-progress';
});

// Add violation
examAttemptSchema.methods.addViolation = function(type, message) {
  this.proctoring.violations.push({
    type,
    timestamp: new Date(),
    message,
  });
  
  // Increment specific counters
  if (type === 'tab-switch') {
    this.proctoring.tabSwitchCount += 1;
    this.proctoring.tabSwitchTimestamps.push(new Date());
  } else if (type === 'fullscreen-exit') {
    this.proctoring.fullscreenExitCount += 1;
    this.proctoring.fullscreenExitTimestamps.push(new Date());
  } else if (type === 'copy-paste') {
    this.proctoring.copyPasteAttempts += 1;
  }
  
  // Check if auto-submit threshold reached
  const maxViolations = parseInt(process.env.MAX_TAB_SWITCHES || 2);
  const totalCriticalViolations = this.proctoring.tabSwitchCount + this.proctoring.fullscreenExitCount;
  
  if (totalCriticalViolations > maxViolations) {
    this.proctoring.autoSubmitted = true;
    this.proctoring.autoSubmitReason = `Exceeded maximum violations (${totalCriticalViolations} violations)`;
    this.status = 'auto-submitted';
  } else if (totalCriticalViolations >= maxViolations) {
    this.proctoring.warningsIssued += 1;
  }
  
  return this.save();
};

// Submit attempt
examAttemptSchema.methods.submit = function(isAutoSubmit = false) {
  this.submittedAt = new Date();
  this.status = isAutoSubmit ? 'auto-submitted' : 'completed';
  
  if (this.startedAt) {
    this.timeSpent = Math.floor((this.submittedAt - this.startedAt) / 1000);
  }
  
  return this.save();
};

const ExamAttempt = mongoose.model('ExamAttempt', examAttemptSchema);

module.exports = ExamAttempt;
