const mongoose = require('mongoose');

const staticIssueSchema = new mongoose.Schema(
  {
    line: Number,
    rule: String,
    severity: String, // 'error' | 'warning' | 'info'
    message: String,
  },
  { _id: false }
);

const aiReviewSchema = new mongoose.Schema(
  {
    bugs: [String],
    codeSmells: [String],
    suggestions: [String],
    complexity: String,
    namingIssues: [String],
    performanceNotes: [String],
    documentation: String,
    refactoringSuggestions: [String],
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    language: {
      type: String,
      enum: ['javascript', 'typescript', 'python'],
      required: true,
    },
    sourceType: {
      type: String,
      enum: ['snippet', 'file'],
      required: true,
    },
    fileName: {
      type: String,
      default: null,
    },
    code: {
      type: String,
      required: true,
    },
    staticAnalysis: [staticIssueSchema],
    aiReview: aiReviewSchema,
    overallSeverity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
