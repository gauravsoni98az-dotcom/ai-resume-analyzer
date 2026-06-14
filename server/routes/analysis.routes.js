const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { createAnalysis, getAnalyses, getAnalysis, deleteAnalysis, getStats } = require('../controllers/analysis.controller');

const router = express.Router();

router.use(protect);

router.post('/', createAnalysis);
router.get('/', getAnalyses);
router.get('/stats', getStats);
router.get('/:id', getAnalysis);
router.delete('/:id', deleteAnalysis);

module.exports = router;
