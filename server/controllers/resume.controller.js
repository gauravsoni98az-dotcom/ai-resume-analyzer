const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume.model');
const User = require('../models/User.model');
const Analysis = require('../models/Analysis.model');
const { extractText, parseResumeText } = require('../utils/textExtractor.utils');

// POST /api/resume/upload
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const { originalname, filename, size, mimetype } = req.file;
    const fileType = mimetype.includes('pdf') ? 'pdf' : 'docx';
    const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', filename);

    // Extract text
    const extractedText = await extractText(filePath, fileType);
    if (!extractedText || extractedText.trim().length < 50) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'Could not extract text from file. Please ensure the file contains readable text.' });
    }

    // Parse basic info
    const parsedData = parseResumeText(extractedText);

    const resume = await Resume.create({
      user: req.user._id,
      fileName: filename,
      originalName: originalname,
      fileType,
      fileSize: size,
      extractedText,
      parsedData,
    });

    // Update user resume count
    await User.findByIdAndUpdate(req.user._id, { $inc: { resumeCount: 1 } });

    res.status(201).json({
      message: 'Resume uploaded successfully',
      resume: {
        id: resume._id,
        originalName: resume.originalName,
        fileType: resume.fileType,
        fileSize: resume.fileSize,
        parsedData: resume.parsedData,
        createdAt: resume.createdAt,
      },
    });
  } catch (error) {
    // Cleanup on error
    if (req.file) {
      const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', req.file.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    next(error);
  }
};

// GET /api/resume
const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id })
      .select('-extractedText')
      .sort({ createdAt: -1 });
    res.json({ resumes });
  } catch (error) {
    next(error);
  }
};

// GET /api/resume/:id
const getResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('analyses');

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found.' });
    }
    res.json({ resume });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/resume/:id
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found.' });
    }

    // Delete file
    const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', resume.fileName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    // Delete related analyses
    await Analysis.deleteMany({ resume: resume._id });

    await resume.deleteOne();
    await User.findByIdAndUpdate(req.user._id, { $inc: { resumeCount: -1 } });

    res.json({ message: 'Resume deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadResume, getResumes, getResume, deleteResume };
