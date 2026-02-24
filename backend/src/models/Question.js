const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  // Reference to exam
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
    index: true,
  },
  
  // Question details
  questionText: {
    type: String,
    required: true,
    trim: true,
  },
  
  // MCQ Options (always 4 options: A, B, C, D)
  options: {
    A: {
      type: String,
      required: true,
      trim: true,
    },
    B: {
      type: String,
      required: true,
      trim: true,
    },
    C: {
      type: String,
      required: true,
      trim: true,
    },
    D: {
      type: String,
      required: true,
      trim: true,
    },
  },
  
  // Correct answer (A, B, C, or D)
  correctOption: {
    type: String,
    required: true,
    enum: ['A', 'B', 'C', 'D'],
  },
  
  // Marks for this question
  marks: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
  
  // Optional explanation for the correct answer
  explanation: {
    type: String,
    trim: true,
  },
  
  // Question metadata
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  
  topic: {
    type: String,
    trim: true,
  },
  
  // Question order in exam
  order: {
    type: Number,
    default: 0,
  },
  
  // Analytics for this question
  analytics: {
    totalAttempts: {
      type: Number,
      default: 0,
    },
    correctAttempts: {
      type: Number,
      default: 0,
    },
    wrongAttempts: {
      type: Number,
      default: 0,
    },
    skippedAttempts: {
      type: Number,
      default: 0,
    },
  },
  
}, {
  timestamps: true,
});

// Virtual for accuracy rate
questionSchema.virtual('accuracyRate').get(function() {
  if (this.analytics.totalAttempts === 0) return 0;
  return ((this.analytics.correctAttempts / this.analytics.totalAttempts) * 100).toFixed(2);
});

// Index for faster queries
questionSchema.index({ examId: 1, order: 1 }); // Compound index for ordering
questionSchema.index({ difficulty: 1 });
questionSchema.index({ 'analytics.totalAttempts': -1 }); // For popularity queries

// Update question analytics
questionSchema.methods.updateAnalytics = function(isCorrect, isSkipped) {
  this.analytics.totalAttempts += 1;
  
  if (isSkipped) {
    this.analytics.skippedAttempts += 1;
  } else if (isCorrect) {
    this.analytics.correctAttempts += 1;
  } else {
    this.analytics.wrongAttempts += 1;
  }
  
  return this.save();
};

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
