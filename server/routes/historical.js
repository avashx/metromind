const express = require('express');
const router = express.Router();
const { 
  getHistoricalRidership, 
  getRidershipTrends,
  getRidershipByYear,
  getRidershipByMonth
} = require('../controllers/historicalController');

// GET /api/historical/ridership - Get historical ridership data
router.get('/ridership', getHistoricalRidership);

// GET /api/historical/trends - Get ridership trends
router.get('/trends', getRidershipTrends);

// GET /api/historical/year/:year - Get ridership by year
router.get('/year/:year', getRidershipByYear);

// GET /api/historical/month/:year/:month - Get ridership by month
router.get('/month/:year/:month', getRidershipByMonth);

module.exports = router;
