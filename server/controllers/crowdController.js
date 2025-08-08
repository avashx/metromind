const { 
  getCrowdDensityData, 
  saveCrowdReport, 
  getCrowdHistoryData,
  getCrowdByStationData,
  getCrowdByCoachData
} = require('../services/crowdService');

const getCrowdDensity = async (req, res) => {
  try {
    const densityData = await getCrowdDensityData();
    res.json({
      success: true,
      data: densityData,
      timestamp: new Date().toISOString(),
      source: 'Crowdsourced reports and mock data',
      disclaimer: 'Crowd density data includes estimated values where real data is unavailable'
    });
  } catch (error) {
    console.error('Error fetching crowd density:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch crowd density',
      message: error.message
    });
  }
};

const submitCrowdReport = async (req, res) => {
  try {
    const { station, density, coach, timestamp } = req.body;
    
    // Validate input
    if (!station || !density) {
      return res.status(400).json({
        success: false,
        error: 'Station and density are required'
      });
    }

    if (density < 1 || density > 10) {
      return res.status(400).json({
        success: false,
        error: 'Density must be between 1 and 10'
      });
    }

    const report = await saveCrowdReport({
      station,
      density: parseInt(density),
      coach: coach || null,
      timestamp: timestamp || new Date().toISOString(),
      source: 'user_report'
    });

    res.json({
      success: true,
      message: 'Crowd report submitted successfully',
      data: report
    });
  } catch (error) {
    console.error('Error submitting crowd report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit crowd report',
      message: error.message
    });
  }
};

const getCrowdHistory = async (req, res) => {
  try {
    const { hours = 24, station } = req.query;
    const historyData = await getCrowdHistoryData(parseInt(hours), station);
    
    res.json({
      success: true,
      data: historyData,
      timeRange: `${hours} hours`,
      station: station || 'all',
      source: 'Crowdsourced and mock data'
    });
  } catch (error) {
    console.error('Error fetching crowd history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch crowd history',
      message: error.message
    });
  }
};

const getCrowdByStation = async (req, res) => {
  try {
    const { stationId } = req.params;
    const stationData = await getCrowdByStationData(stationId);
    
    res.json({
      success: true,
      data: stationData,
      station: stationId,
      timestamp: new Date().toISOString(),
      source: 'Crowdsourced and mock data'
    });
  } catch (error) {
    console.error('Error fetching station crowd data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch station crowd data',
      message: error.message
    });
  }
};

const getCrowdByCoach = async (req, res) => {
  try {
    const { coachId } = req.params;
    const coachData = await getCrowdByCoachData(coachId);
    
    res.json({
      success: true,
      data: coachData,
      coach: coachId,
      timestamp: new Date().toISOString(),
      source: 'Mock data (coach-level data not publicly available)',
      disclaimer: 'Coach-level data is simulated for demonstration purposes'
    });
  } catch (error) {
    console.error('Error fetching coach crowd data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch coach crowd data',
      message: error.message
    });
  }
};

module.exports = {
  getCrowdDensity,
  submitCrowdReport,
  getCrowdHistory,
  getCrowdByStation,
  getCrowdByCoach
};
