const express = require('express');
const router = express.Router();
const { getRealtimeData, getTrainPositions, getSchedules } = require('../controllers/realtimeController');

// GET /api/realtime - Get all real-time data
router.get('/', getRealtimeData);

// GET /api/realtime/trains - Get current train positions
router.get('/trains', getTrainPositions);

// GET /api/realtime/schedules - Get current schedules
router.get('/schedules', getSchedules);

module.exports = router;
