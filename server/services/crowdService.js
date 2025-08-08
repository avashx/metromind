const cron = require('node-cron');
const { getStationsData } = require('./stationsService');

// In-memory storage for crowd data (in production, use MongoDB)
let crowdReports = [];
let mockCrowdData = [];

const getCrowdDensityData = async () => {
  // Combine real user reports with mock data
  const stations = await getStationsData();
  const now = new Date();
  
  // Generate current crowd data for each station
  const currentCrowdData = stations.map(station => {
    const recentReports = crowdReports.filter(report => 
      report.station === station.id && 
      new Date(report.timestamp) > new Date(now.getTime() - 3600000) // Last hour
    );
    
    // Calculate average from user reports or use mock data
    let avgDensity;
    if (recentReports.length > 0) {
      avgDensity = recentReports.reduce((sum, report) => sum + report.density, 0) / recentReports.length;
    } else {
      // Generate mock density based on time of day and station type
      avgDensity = generateMockDensityForStation(station, now);
    }
    
    return {
      stationId: station.id,
      stationName: station.name,
      density: Math.round(avgDensity),
      crowdLevel: getCrowdLevel(avgDensity),
      lastUpdated: now.toISOString(),
      source: recentReports.length > 0 ? 'user_reports' : 'estimated',
      userReports: recentReports.length,
      coaches: generateCoachCrowdData()
    };
  });
  
  return {
    stations: currentCrowdData,
    timestamp: now.toISOString(),
    totalStations: currentCrowdData.length,
    averageDensity: currentCrowdData.reduce((sum, station) => sum + station.density, 0) / currentCrowdData.length
  };
};

const saveCrowdReport = async (reportData) => {
  const report = {
    id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    ...reportData,
    submittedAt: new Date().toISOString()
  };
  
  crowdReports.push(report);
  
  // Keep only reports from last 24 hours
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  crowdReports = crowdReports.filter(r => new Date(r.timestamp) > cutoff);
  
  return report;
};

const getCrowdHistoryData = async (hours, stationFilter) => {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
  
  let filteredReports = crowdReports.filter(report => new Date(report.timestamp) > cutoff);
  
  if (stationFilter) {
    filteredReports = filteredReports.filter(report => 
      report.station.toLowerCase().includes(stationFilter.toLowerCase())
    );
  }
  
  // Group by hour for trend analysis
  const hourlyData = {};
  filteredReports.forEach(report => {
    const hourKey = new Date(report.timestamp).toISOString().substr(0, 13) + ':00:00.000Z';
    if (!hourlyData[hourKey]) {
      hourlyData[hourKey] = [];
    }
    hourlyData[hourKey].push(report);
  });
  
  const trends = Object.keys(hourlyData).map(hour => ({
    hour,
    averageDensity: hourlyData[hour].reduce((sum, r) => sum + r.density, 0) / hourlyData[hour].length,
    reportCount: hourlyData[hour].length,
    maxDensity: Math.max(...hourlyData[hour].map(r => r.density)),
    minDensity: Math.min(...hourlyData[hour].map(r => r.density))
  })).sort((a, b) => new Date(a.hour) - new Date(b.hour));
  
  return {
    trends,
    totalReports: filteredReports.length,
    timeRange: `${hours} hours`,
    station: stationFilter || 'all'
  };
};

const getCrowdByStationData = async (stationId) => {
  const stationReports = crowdReports.filter(report => 
    report.station === stationId || 
    report.station.toLowerCase().includes(stationId.toLowerCase())
  );
  
  const recent = stationReports.filter(report => 
    new Date(report.timestamp) > new Date(Date.now() - 3600000) // Last hour
  );
  
  return {
    stationId,
    currentDensity: recent.length > 0 ? 
      recent.reduce((sum, r) => sum + r.density, 0) / recent.length : 
      generateMockDensityForTime(new Date()),
    recentReports: recent.slice(-10), // Last 10 reports
    totalReports: stationReports.length,
    averageDensity: stationReports.length > 0 ? 
      stationReports.reduce((sum, r) => sum + r.density, 0) / stationReports.length : 
      5, // Default average
    coaches: generateCoachCrowdData()
  };
};

const getCrowdByCoachData = async (coachId) => {
  // Mock coach-level data since it's not publicly available
  const coaches = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
  const targetCoach = coachId || coaches[Math.floor(Math.random() * coaches.length)];
  
  return {
    coachId: targetCoach,
    density: Math.floor(Math.random() * 10) + 1,
    occupancy: Math.floor(Math.random() * 100),
    crowdLevel: getCrowdLevel(Math.floor(Math.random() * 10) + 1),
    lastUpdated: new Date().toISOString(),
    disclaimer: 'Coach-level data is simulated for demonstration purposes',
    estimatedCapacity: 300, // Typical Delhi Metro coach capacity
    currentPassengers: Math.floor(Math.random() * 300),
    airConditioning: Math.random() > 0.1 ? 'WORKING' : 'NOT_WORKING',
    accessibility: targetCoach === 'C1' || targetCoach === 'C6' ? 'WHEELCHAIR_ACCESSIBLE' : 'STANDARD'
  };
};

const generateMockDensityForStation = (station, time) => {
  const hour = time.getHours();
  let baseDensity = 3; // Default low density
  
  // Adjust based on time of day
  if (hour >= 7 && hour <= 9) { // Morning rush
    baseDensity = 8;
  } else if (hour >= 17 && hour <= 19) { // Evening rush
    baseDensity = 9;
  } else if (hour >= 10 && hour <= 16) { // Daytime
    baseDensity = 5;
  } else if (hour >= 20 && hour <= 22) { // Early evening
    baseDensity = 6;
  }
  
  // Adjust based on station type
  if (station.interchange) {
    baseDensity += 2; // Interchange stations are busier
  }
  
  if (station.zone === 'Central') {
    baseDensity += 1; // Central Delhi is busier
  }
  
  // Add some randomness
  const variation = (Math.random() - 0.5) * 2; // -1 to +1
  return Math.max(1, Math.min(10, baseDensity + variation));
};

const generateMockDensityForTime = (time) => {
  const hour = time.getHours();
  
  if (hour >= 7 && hour <= 9) return Math.floor(Math.random() * 3) + 7; // 7-9
  if (hour >= 17 && hour <= 19) return Math.floor(Math.random() * 3) + 8; // 8-10
  if (hour >= 10 && hour <= 16) return Math.floor(Math.random() * 3) + 4; // 4-6
  if (hour >= 20 && hour <= 22) return Math.floor(Math.random() * 3) + 5; // 5-7
  return Math.floor(Math.random() * 3) + 2; // 2-4 (late night/early morning)
};

const generateCoachCrowdData = () => {
  return Array.from({ length: 6 }, (_, i) => ({
    coachId: `C${i + 1}`,
    density: Math.floor(Math.random() * 10) + 1,
    occupancy: Math.floor(Math.random() * 100),
    status: Math.random() > 0.95 ? 'OUT_OF_SERVICE' : 'OPERATIONAL'
  }));
};

const getCrowdLevel = (density) => {
  if (density <= 2) return 'VERY_LOW';
  if (density <= 4) return 'LOW';
  if (density <= 6) return 'MODERATE';
  if (density <= 8) return 'HIGH';
  return 'VERY_HIGH';
};

// Initialize with some mock data
const initializeMockData = async () => {
  const stations = await getStationsData();
  const now = new Date();
  
  // Generate 100 mock reports over the last 24 hours
  for (let i = 0; i < 100; i++) {
    const randomStation = stations[Math.floor(Math.random() * stations.length)];
    const randomTime = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000);
    
    const report = {
      id: `mock_${i}`,
      station: randomStation.id,
      density: generateMockDensityForTime(randomTime),
      coach: Math.random() > 0.7 ? `C${Math.floor(Math.random() * 6) + 1}` : null,
      timestamp: randomTime.toISOString(),
      source: 'mock_data',
      submittedAt: randomTime.toISOString()
    };
    
    crowdReports.push(report);
  }
  
  console.log('✅ Mock crowd data initialized');
};

// Update mock data periodically
const startMockDataUpdates = () => {
  cron.schedule('*/5 * * * *', async () => { // Every 5 minutes
    const stations = await getStationsData();
    const randomStation = stations[Math.floor(Math.random() * stations.length)];
    
    const report = {
      id: `auto_${Date.now()}`,
      station: randomStation.id,
      density: generateMockDensityForTime(new Date()),
      timestamp: new Date().toISOString(),
      source: 'auto_generated',
      submittedAt: new Date().toISOString()
    };
    
    crowdReports.push(report);
    
    // Keep only last 1000 reports to prevent memory issues
    if (crowdReports.length > 1000) {
      crowdReports = crowdReports.slice(-1000);
    }
  });
};

// Initialize on startup
setTimeout(initializeMockData, 1000);
setTimeout(startMockDataUpdates, 2000);

module.exports = {
  getCrowdDensityData,
  saveCrowdReport,
  getCrowdHistoryData,
  getCrowdByStationData,
  getCrowdByCoachData
};
