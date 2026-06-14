const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
    required: true,
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx'],
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  extractedText: {
    type: String,
    required: true,
  },
  parsedData: {
    name: String,
    email: String,
    phone: String,
    skills: [String],
    experience: [{
      company: String,
      role: String,
      duration: String,
      description: String,
    }],
    education: [{
      institution: String,
      degree: String,
      year: String,
    }],
    summary: String,
  },
  analyses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Analysis',
  }],
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
