const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  // Basic exam information
  title: {
    type: String,
    required: true,
    trim: true,
  },
  
  description: {
    type: String,
    required: true,
    trim: true,
  },
  
  // Categorization
  category: {
    type: String,
    required: true,
    enum: ['programming', 'mathematics', 'science', 'general-knowledge', 'language', 'business', 'practice', 'other'],
  },
  
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard', 'expert'],
  },
  
  // Exam configuration
  duration: {
    type: Number, // in minutes
    required: true,
    min: 1,
  },
  
  totalMarks: {
    type: Number,
    required: true,
    min: 1,
  },
  
  passingMarks: {
    type: Number,
    required: true,
    min: 0,
  },
  
  negativeMarking: {
    enabled: {
      type: Boolean,
      default: false,
    },
    marksPerWrong: {
      type: Number,
      default: 0,
    },
  },
  
  // Scheduling
  startTime: {
    type: Date,
    required: true,
  },
  
  endTime: {
    type: Date,
    required: true,
  },
  
  // Publishing status
  isPublished: {
    type: Boolean,
    default: false,
  },
  
  // Practice exam flag (AI-generated for practice)
  isPractice: {
    type: Boolean,
    default: false,
  },
  
  // Creator reference
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  
  // Exam settings
  settings: {
    shuffleQuestions: {
      type: Boolean,
      default: false,
    },
    shuffleOptions: {
      type: Boolean,
      default: false,
    },
    showResultImmediately: {
      type: Boolean,
      default: true,
    },
    allowReview: {
      type: Boolean,
      default: true,
    },
    requireFullscreen: {
      type: Boolean,
      default: true,
    },
    preventTabSwitch: {
      type: Boolean,
      default: true,
    },
    preventCopyPaste: {
      type: Boolean,
      default: true,
    },
    maxAttempts: {
      type: Number,
      default: 1,
    },
  },
  
  // Analytics
  analytics: {
    totalAttempts: {
      type: Number,
      default: 0,
    },
    completedAttempts: {
      type: Number,
      default: 0,
    },
    averageScore: {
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
    passRate: {
      type: Number,
      default: 0,
    },
  },
  
  // Metadata
  tags: [{
    type: String,
    trim: true,
  }],
  
  instructions: {
    type: String,
    default: 'Read all questions carefully and select the best answer.',
  },
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for questions
examSchema.virtual('questions', {
  ref: 'Question',
  localField: '_id',
  foreignField: 'examId',
});

// Virtual for number of questions
examSchema.virtual('questionCount', {
  ref: 'Question',
  localField: '_id',
  foreignField: 'examId',
  count: true,
});

// Check if exam is currently active
examSchema.virtual('isActive').get(function() {
  const now = new Date();
  return this.isPublished && now >= this.startTime && now <= this.endTime;
});

// Check if exam is upcoming
examSchema.virtual('isUpcoming').get(function() {
  const now = new Date();
  return this.isPublished && now < this.startTime;
});

// Check if exam has ended
examSchema.virtual('hasEnded').get(function() {
  const now = new Date();
  return now > this.endTime;
});

// Index for faster queries
examSchema.index({ isPublished: 1, startTime: 1, endTime: 1 });
examSchema.index({ category: 1, difficulty: 1 });
examSchema.index({ createdBy: 1 });
examSchema.index({ isPractice: 1, createdBy: 1 }); // For practice exams
examSchema.index({ category: 1, isPublished: 1 }); // For filtered lists
examSchema.index({ difficulty: 1, isPublished: 1 }); // For filtered lists
examSchema.index({ createdAt: -1 }); // For sorting by newest
examSchema.index({ 'analytics.totalAttempts': -1 }); // For popular exams
// Compound index for common query pattern
examSchema.index({ isPublished: 1, endTime: -1, category: 1 });

// Update analytics after attempt
examSchema.methods.updateAnalytics = async function(attemptScore) {
  this.analytics.totalAttempts += 1;
  this.analytics.completedAttempts += 1;
  
  // Update average score
  const totalScore = (this.analytics.averageScore * (this.analytics.completedAttempts - 1)) + attemptScore;
  this.analytics.averageScore = totalScore / this.analytics.completedAttempts;
  
  // Update highest/lowest
  if (attemptScore > this.analytics.highestScore) {
    this.analytics.highestScore = attemptScore;
  }
  
  if (this.analytics.lowestScore === null || attemptScore < this.analytics.lowestScore) {
    this.analytics.lowestScore = attemptScore;
  }
  
  return this.save();
};

const Exam = mongoose.model('Exam', examSchema);

module.exports = Exam;
