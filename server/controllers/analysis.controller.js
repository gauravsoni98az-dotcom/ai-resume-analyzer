const Analysis = require('../models/Analysis.model');
const Resume = require('../models/Resume.model');
const User = require('../models/User.model');
const { analyzeResumeWithAI } = require('../utils/gemini.utils');

// POST /api/analysis
const createAnalysis = async (req, res, next) => {
  try {
    const { resumeId, jobDescription, jobTitle } = req.body;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({ error: 'Resume ID and job description are required.' });
    }

    const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found.' });
    }

    // Create pending analysis
    const analysis = await Analysis.create({
      user: req.user._id,
      resume: resumeId,
      jobDescription,
      jobTitle: jobTitle || '',
      status: 'processing',
    });

    // Add analysis reference to resume
    await Resume.findByIdAndUpdate(resumeId, {
      $push: { analyses: analysis._id },
    });

    // Run AI analysis
    try {
      const aiResult = await analyzeResumeWithAI(resume.extractedText, jobDescription);

      await Analysis.findByIdAndUpdate(analysis._id, {
        atsScore: aiResult.atsScore,
        aiAnalysis: {
          summary: aiResult.summary,
          strengths: aiResult.strengths,
          weaknesses: aiResult.weaknesses,
          missingSkills: aiResult.missingSkills,
          improvementSuggestions: aiResult.improvementSuggestions,
          interviewTips: aiResult.interviewTips,
        },
        matchedKeywords: aiResult.matchedKeywords || [],
        missingKeywords: aiResult.missingKeywords || [],
        status: 'completed',
      });

      await User.findByIdAndUpdate(req.user._id, { $inc: { analysisCount: 1 } });

      const updatedAnalysis = await Analysis.findById(analysis._id).populate('resume', 'originalName fileType');
      res.status(201).json({ message: 'Analysis completed', analysis: updatedAnalysis });

    } catch (aiError) {
      await Analysis.findByIdAndUpdate(analysis._id, { status: 'failed' });
      return res.status(500).json({ error: 'AI analysis failed. Please check your Gemini API key.' });
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/analysis
const getAnalyses = async (req, res, next) => {
  try {
    const analyses = await Analysis.find({ user: req.user._id })
      .populate('resume', 'originalName fileType')
      .sort({ createdAt: -1 });
    res.json({ analyses });
  } catch (error) {
    next(error);
  }
};

// GET /api/analysis/:id
const getAnalysis = async (req, res, next) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('resume', 'originalName fileType parsedData');

    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found.' });
    }
    res.json({ analysis });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/analysis/:id
const deleteAnalysis = async (req, res, next) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user._id });
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found.' });
    }

    await Resume.findByIdAndUpdate(analysis.resume, {
      $pull: { analyses: analysis._id },
    });

    await analysis.deleteOne();
    res.json({ message: 'Analysis deleted.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/analysis/stats
const getStats = async (req, res, next) => {
  try {
    const totalAnalyses = await Analysis.countDocuments({ user: req.user._id, status: 'completed' });
    const avgScoreResult = await Analysis.aggregate([
      { $match: { user: req.user._id, status: 'completed' } },
      { $group: { _id: null, avgScore: { $avg: '$atsScore.overall' } } },
    ]);
    const avgScore = avgScoreResult[0]?.avgScore?.toFixed(1) || 0;
    const totalResumes = await Resume.countDocuments({ user: req.user._id });
    const recentAnalyses = await Analysis.find({ user: req.user._id, status: 'completed' })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('resume', 'originalName');

    res.json({ stats: { totalAnalyses, avgScore, totalResumes, recentAnalyses } });
  } catch (error) {
    next(error);
  }
};

module.exports = { createAnalysis, getAnalyses, getAnalysis, deleteAnalysis, getStats };
