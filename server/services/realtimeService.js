const axios = require('axios');
const cron = require('node-cron');
const { getStationsData } = require('./stationsService');
const { getRoutesData } = require('./routesService');

let realtimeCache = {
  trains: [],
  lastUpdated: null
};

const getRealtimeTrainData = async () => {
  try {
    // Try to fetch from OTD API first
    try {
      const response = await axios.get(`${process.env.OTD_BASE_URL}/realtime/trains`, {
        headers: {
          'Authorization': `Bearer ${process.env.OTD_API_KEY}`
        }
      });
      return response.data;
    } catch (apiError) {
      console.log('OTD real-time API not available, generating mock data');
      return generateMockRealtimeData();
    }
  } catch (error) {
    console.error('Error fetching real-time data:', error);
    throw error;
  }
};

const getTrainPositionsData = async () => {
  const realtimeData = await getRealtimeTrainData();
  return realtimeData.trains || realtimeData;
};

const getSchedulesData = async () => {
  try {
    // Try to fetch from OTD API first
    try {
      const response = await axios.get(`${process.env.OTD_BASE_URL}/staticDMRC/schedules`, {
        headers: {
          'Authorization': `Bearer ${process.env.OTD_API_KEY}`
        }
      });
      return response.data;
    } catch (apiError) {
      console.log('OTD schedules API not available, using mock data');
      return generateMockScheduleData();
    }
  } catch (error) {
    console.error('Error fetching schedules:', error);
    throw error;
  }
};

const generateMockRealtimeData = async () => {
  const stations = await getStationsData();
  const routes = await getRoutesData();
  const now = new Date();
  
  const trains = [];
  
  // Generate mock trains for each route
  routes.forEach((route, routeIndex) => {
    const numTrains = Math.floor(Math.random() * 8) + 4; // 4-12 trains per route
    
    for (let i = 0; i < numTrains; i++) {
      const randomStationIndex = Math.floor(Math.random() * route.stations.length);
      const currentStation = route.stations[randomStationIndex];
      const nextStationIndex = (randomStationIndex + 1) % route.stations.length;
      const nextStation = route.stations[nextStationIndex];
      
      // Find station coordinates from stations data
      const currentStationData = stations.find(s => s.name === currentStation);
      const nextStationData = stations.find(s => s.name === nextStation);
      
      // Generate position between current and next station or at current station
      let lat, lng;
      if (currentStationData && currentStationData.coordinates) {
        // Position train near current station with slight random offset
        lat = currentStationData.coordinates[0] + (Math.random() - 0.5) * 0.002; // ~200m random offset
        lng = currentStationData.coordinates[1] + (Math.random() - 0.5) * 0.002;
      } else {
        // Fallback to Delhi metro area coordinates
        lat = 28.6139 + (Math.random() - 0.5) * 0.3; // Delhi area
        lng = 77.2090 + (Math.random() - 0.5) * 0.4;
      }
      
      const train = {
        id: `${route.id}_TRAIN_${i + 1}`,
        trainNumber: `${route.name.split(' ')[0]}${String(i + 1).padStart(3, '0')}`,
        route: route.id,
        routeName: route.name,
        line: route.name,
        currentStation: currentStation,
        nextStation: nextStation,
        lat: lat,
        lng: lng,
        position: [lat, lng], // Alternative format
        direction: Math.random() > 0.5 ? 'UP' : 'DOWN',
        status: getRandomStatus(),
        estimatedArrival: new Date(now.getTime() + Math.random() * 600000), // Random time in next 10 minutes
        lastUpdated: now,
        speed: Math.floor(Math.random() * 60) + 20, // 20-80 km/h
        occupancy: Math.floor(Math.random() * 100), // 0-100%
        crowdLevel: Math.floor(Math.random() * 5) + 1, // 1-5 crowd level
        delay: Math.floor(Math.random() * 180), // 0-3 minutes delay
        coaches: generateMockCoachData()
      };
      
      trains.push(train);
    }
  });
  
  return {
    trains,
    timestamp: now.toISOString(),
    totalTrains: trains.length,
    activeRoutes: routes.length
  };
};

const getRandomStatus = () => {
  const statuses = ['ON_TIME', 'DELAYED', 'APPROACHING', 'AT_STATION', 'DEPARTED'];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

const generateMockCoachData = () => {
  const coaches = [];
  const numCoaches = 6; // Standard Delhi Metro train has 6 coaches
  
  for (let i = 1; i <= numCoaches; i++) {
    coaches.push({
      coachId: `C${i}`,
      position: i,
      occupancy: Math.floor(Math.random() * 100),
      status: Math.random() > 0.95 ? 'OUT_OF_SERVICE' : 'OPERATIONAL',
      type: i === 1 || i === 6 ? 'DRIVER_CAB' : 'PASSENGER'
    });
  }
  
  return coaches;
};

const generateMockScheduleData = () => {
  const schedules = [];
  const routes = ['BLUE_LINE', 'YELLOW_LINE', 'RED_LINE', 'GREEN_LINE', 'VIOLET_LINE', 'MAGENTA_LINE'];
  
  routes.forEach(route => {
    // Generate schedules for a typical weekday
    const routeSchedules = [];
    
    // Morning rush (6:00 AM - 10:00 AM) - every 2-3 minutes
    for (let hour = 6; hour < 10; hour++) {
      for (let minute = 0; minute < 60; minute += 3) {
        routeSchedules.push({
          time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
          type: 'PEAK'
        });
      }
    }
    
    // Off-peak (10:00 AM - 5:00 PM) - every 4-5 minutes
    for (let hour = 10; hour < 17; hour++) {
      for (let minute = 0; minute < 60; minute += 5) {
        routeSchedules.push({
          time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
          type: 'OFF_PEAK'
        });
      }
    }
    
    // Evening rush (5:00 PM - 9:00 PM) - every 2-3 minutes
    for (let hour = 17; hour < 21; hour++) {
      for (let minute = 0; minute < 60; minute += 3) {
        routeSchedules.push({
          time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
          type: 'PEAK'
        });
      }
    }
    
    // Late evening (9:00 PM - 11:00 PM) - every 6-8 minutes
    for (let hour = 21; hour < 23; hour++) {
      for (let minute = 0; minute < 60; minute += 7) {
        routeSchedules.push({
          time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
          type: 'LATE'
        });
      }
    }
    
    schedules.push({
      route,
      schedules: routeSchedules,
      firstTrain: '06:00',
      lastTrain: '23:00'
    });
  });
  
  return schedules;
};

// Real-time updates via Socket.io
const startRealtimeUpdates = (io) => {
  // Update real-time data every 30 seconds
  cron.schedule('*/30 * * * * *', async () => {
    try {
      const realtimeData = await generateMockRealtimeData();
      realtimeCache = {
        ...realtimeData,
        lastUpdated: new Date().toISOString()
      };
      
      // Emit to all connected clients
      io.to('realtime_updates').emit('realtimeUpdate', realtimeCache);
    } catch (error) {
      console.error('Error updating real-time data:', error);
    }
  });
  
  console.log('✅ Real-time updates started');
};

module.exports = {
  getRealtimeTrainData,
  getTrainPositionsData,
  getSchedulesData,
  startRealtimeUpdates
};
