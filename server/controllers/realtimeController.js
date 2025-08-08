const { 
  getRealtimeTrainData, 
  getTrainPositionsData, 
  getSchedulesData 
} = require('../services/realtimeService');

const getRealtimeData = async (req, res) => {
  try {
    const data = await getRealtimeTrainData();
    res.json({
      success: true,
      data: data,
      timestamp: new Date().toISOString(),
      source: 'Delhi OTD Real-time API (with approximations)',
      disclaimer: 'Real-time data is estimated based on schedules and current time'
    });
  } catch (error) {
    console.error('Error fetching real-time data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch real-time data',
      message: error.message
    });
  }
};

const getTrainPositions = async (req, res) => {
  try {
    const positions = await getTrainPositionsData();
    res.json({
      success: true,
      data: positions,
      timestamp: new Date().toISOString(),
      source: 'Estimated positions based on schedules',
      disclaimer: 'Train positions are approximated based on schedule data'
    });
  } catch (error) {
    console.error('Error fetching train positions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch train positions',
      message: error.message
    });
  }
};

const getSchedules = async (req, res) => {
  try {
    const schedules = await getSchedulesData();
    res.json({
      success: true,
      data: schedules,
      timestamp: new Date().toISOString(),
      source: 'Delhi OTD Static Schedule Data'
    });
  } catch (error) {
    console.error('Error fetching schedules:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch schedules',
      message: error.message
    });
  }
};

module.exports = {
  getRealtimeData,
  getTrainPositions,
  getSchedules
};
