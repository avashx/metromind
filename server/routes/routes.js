const express = require('express');
const router = express.Router();
const { getAllRoutes, getRouteById, getRoutesByStation } = require('../controllers/routesController');

// GET /api/routes - Get all metro routes
router.get('/', getAllRoutes);

// GET /api/routes/:id - Get route by ID
router.get('/:id', getRouteById);

// GET /api/routes/station/:stationId - Get routes by station
router.get('/station/:stationId', getRoutesByStation);

module.exports = router;
