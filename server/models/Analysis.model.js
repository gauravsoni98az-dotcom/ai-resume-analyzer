const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true,
  },
  jobDescription: {
    type: String,
    required: true,
  },
  jobTitle: {
    type: String,
    default: '',
  },
  atsScore: {
    overall: { type: Number, default: 0 },
    skillsMatch: { type: Number, default: 0 },
    experienceMatch: { type: Number, default: 0 },
    educationMatch: { type: Number, default: 0 },
    keywordsMatch: { type: Number, default: 0 },
  },
  aiAnalysis: {
    summary: String,
    strengths: [String],
    weaknesses: [String],
    missingSkills: [String],
    improvementSuggestions: [String],
    interviewTips: [String],
  },
  matchedKeywords: [String],
  missingKeywords: [String],
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
  },
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);
