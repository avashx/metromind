const { getRoutesData, getRouteData, getRoutesByStationData } = require('../services/routesService');

const getAllRoutes = async (req, res) => {
  try {
    const routes = await getRoutesData();
    res.json({
      success: true,
      data: routes,
      count: routes.length,
      source: 'Delhi OTD Static Data'
    });
  } catch (error) {
    console.error('Error fetching routes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch routes',
      message: error.message
    });
  }
};

const getRouteById = async (req, res) => {
  try {
    const { id } = req.params;
    const route = await getRouteData(id);
    
    if (!route) {
      return res.status(404).json({
        success: false,
        error: 'Route not found'
      });
    }

    res.json({
      success: true,
      data: route,
      source: 'Delhi OTD Static Data'
    });
  } catch (error) {
    console.error('Error fetching route:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch route',
      message: error.message
    });
  }
};

const getRoutesByStation = async (req, res) => {
  try {
    const { stationId } = req.params;
    const routes = await getRoutesByStationData(stationId);
    
    res.json({
      success: true,
      data: routes,
      count: routes.length,
      station: stationId,
      source: 'Delhi OTD Static Data'
    });
  } catch (error) {
    console.error('Error fetching routes by station:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch routes by station',
      message: error.message
    });
  }
};

module.exports = {
  getAllRoutes,
  getRouteById,
  getRoutesByStation
};
