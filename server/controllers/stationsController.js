const { getStationsData, getStationData, getStationsByLineData } = require('../services/stationsService');

const getAllStations = async (req, res) => {
  try {
    const stations = await getStationsData();
    res.json({
      success: true,
      data: stations,
      count: stations.length,
      source: 'Delhi Metro Stations Dataset via OTD API'
    });
  } catch (error) {
    console.error('Error fetching stations:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stations',
      message: error.message
    });
  }
};

const getStationById = async (req, res) => {
  try {
    const { id } = req.params;
    const station = await getStationData(id);
    
    if (!station) {
      return res.status(404).json({
        success: false,
        error: 'Station not found'
      });
    }

    res.json({
      success: true,
      data: station,
      source: 'Delhi Metro Stations Dataset via OTD API'
    });
  } catch (error) {
    console.error('Error fetching station:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch station',
      message: error.message
    });
  }
};

const getStationsByLine = async (req, res) => {
  try {
    const { lineId } = req.params;
    const stations = await getStationsByLineData(lineId);
    
    res.json({
      success: true,
      data: stations,
      count: stations.length,
      line: lineId,
      source: 'Delhi Metro Stations Dataset via OTD API'
    });
  } catch (error) {
    console.error('Error fetching stations by line:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stations by line',
      message: error.message
    });
  }
};

module.exports = {
  getAllStations,
  getStationById,
  getStationsByLine
};
