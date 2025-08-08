const express = require('express');
const router = express.Router();
const { getAllStations, getStationById, getStationsByLine } = require('../controllers/stationsController');

// GET /api/stations - Get all metro stations
router.get('/', getAllStations);

// GET /api/stations/:id - Get station by ID
router.get('/:id', getStationById);

// GET /api/stations/line/:lineId - Get stations by metro line
router.get('/line/:lineId', getStationsByLine);

module.exports = router;
