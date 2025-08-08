const express = require('express');
const router = express.Router();
const { 
  getCrowdDensity, 
  submitCrowdReport, 
  getCrowdHistory,
  getCrowdByStation,
  getCrowdByCoach
} = require('../controllers/crowdController');

// GET /api/crowd/density - Get current crowd density
router.get('/density', getCrowdDensity);

// POST /api/crowd/report - Submit crowd density report
router.post('/report', submitCrowdReport);

// GET /api/crowd/history - Get crowd density history
router.get('/history', getCrowdHistory);

// GET /api/crowd/station/:stationId - Get crowd density for specific station
router.get('/station/:stationId', getCrowdByStation);

// GET /api/crowd/coach/:coachId - Get crowd density for specific coach
router.get('/coach/:coachId', getCrowdByCoach);

module.exports = router;
