const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const { uploadResume, getResumes, getResume, deleteResume } = require('../controllers/resume.controller');

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('resume'), uploadResume);
router.get('/', getResumes);
router.get('/:id', getResume);
router.delete('/:id', deleteResume);

module.exports = router;
