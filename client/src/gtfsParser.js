// GTFS Data Parser for Delhi Metro
import { parse } from 'papaparse';

export class GTFSParser {
  constructor() {
    this.data = {
      stops: [],
      routes: [],
      shapes: [],
      stopTimes: [],
      trips: []
    };
  }

  async loadGTFSData() {
    try {
      // Load all GTFS files
      const [stops, routes, shapes, stopTimes, trips] = await Promise.all([
        this.loadCSV('/data/txt/stops.txt'),
        this.loadCSV('/data/txt/routes.txt'),
        this.loadCSV('/data/txt/shapes.txt'),
        this.loadCSV('/data/txt/stop_times.txt'),
        this.loadCSV('/data/txt/trips.txt')
      ]);

      this.data.stops = stops;
      this.data.routes = routes;
      this.data.shapes = shapes;
      this.data.stopTimes = stopTimes;
      this.data.trips = trips;

      return this.processData();
    } catch (error) {
      console.error('Error loading GTFS data:', error);
      return this.getMockData();
    }
  }

  async loadCSV(filePath) {
    try {
      const response = await fetch(filePath);
      const csvText = await response.text();
      
      return new Promise((resolve, reject) => {
        parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => resolve(results.data),
          error: (error) => reject(error)
        });
      });
    } catch (error) {
      console.error(`Error loading ${filePath}:`, error);
      return [];
    }
  }

  processData() {
    // Process stops into GeoJSON format
    const stationsGeoJSON = {
      type: 'FeatureCollection',
      features: this.data.stops.map(stop => ({
        type: 'Feature',
        properties: {
          name: stop.stop_name,
          stopId: stop.stop_id,
          stopCode: stop.stop_code,
          type: 'station',
          lines: this.getStopLines(stop.stop_id),
          crowdLevel: this.getCrowdLevel(),
          nextTrain: this.getNextTrain()
        },
        geometry: {
          type: 'Point',
          coordinates: [parseFloat(stop.stop_lon), parseFloat(stop.stop_lat)]
        }
      })).filter(station => 
        station.geometry.coordinates[0] && station.geometry.coordinates[1]
      )
    };

    // Process routes into lines
    const routeColors = {
      'RED': '#dc2626',
      'BLUE': '#2563eb',
      'YELLOW': '#eab308',
      'GREEN': '#16a34a',
      'VIOLET': '#7c3aed',
      'PINK': '#ec4899',
      'MAGENTA': '#d946ef',
      'GRAY': '#6b7280',
      'RAPID': '#f59e0b'
    };

    const linesGeoJSON = {
      type: 'FeatureCollection',
      features: this.data.routes.map(route => {
        const colorKey = route.route_long_name?.split('_')[0] || 'GRAY';
        const shapeId = this.getShapeForRoute(route.route_id);
        const coordinates = this.getShapeCoordinates(shapeId);
        
        if (coordinates.length === 0) return null;

        return {
          type: 'Feature',
          properties: {
            name: route.route_long_name || route.route_short_name,
            routeId: route.route_id,
            color: routeColors[colorKey] || '#6b7280',
            type: 'route'
          },
          geometry: {
            type: 'LineString',
            coordinates: coordinates
          }
        };
      }).filter(line => line !== null)
    };

    // Generate mock train positions
    const trainsGeoJSON = this.generateTrainPositions(linesGeoJSON);

    // Calculate ridership data
    const ridershipData = this.calculateRidership();

    return {
      stations: stationsGeoJSON,
      lines: linesGeoJSON,
      trains: trainsGeoJSON,
      ridership: ridershipData,
      stats: this.calculateStats()
    };
  }

  getStopLines(stopId) {
    // Find which routes serve this stop
    const routesForStop = this.data.stopTimes
      .filter(st => st.stop_id === stopId)
      .map(st => {
        const trip = this.data.trips.find(t => t.trip_id === st.trip_id);
        return trip ? trip.route_id : null;
      })
      .filter(Boolean);

    const uniqueRoutes = [...new Set(routesForStop)];
    return uniqueRoutes.map(routeId => {
      const route = this.data.routes.find(r => r.route_id === routeId);
      return route ? route.route_long_name || route.route_short_name : 'Unknown';
    });
  }

  getShapeForRoute(routeId) {
    // Find a trip for this route and get its shape
    const trip = this.data.trips.find(t => t.route_id === routeId);
    return trip ? trip.shape_id : null;
  }

  getShapeCoordinates(shapeId) {
    if (!shapeId) return [];
    
    return this.data.shapes
      .filter(shape => shape.shape_id === shapeId)
      .sort((a, b) => parseInt(a.shape_pt_sequence) - parseInt(b.shape_pt_sequence))
      .map(point => [parseFloat(point.shape_pt_lon), parseFloat(point.shape_pt_lat)])
      .filter(coord => coord[0] && coord[1]);
  }

  getCrowdLevel() {
    const levels = ['Low', 'Medium', 'High'];
    return levels[Math.floor(Math.random() * levels.length)];
  }

  getNextTrain() {
    return `${Math.floor(Math.random() * 8) + 1} min`;
  }

  generateTrainPositions(linesGeoJSON) {
    const trains = [];
    
    linesGeoJSON.features.forEach((line, index) => {
      if (line.geometry.coordinates.length > 1 && Math.random() > 0.3) {
        const coords = line.geometry.coordinates;
        const randomIndex = Math.floor(Math.random() * coords.length);
        const position = coords[randomIndex];
        
        trains.push({
          type: 'Feature',
          properties: {
            name: `Train ${line.properties.name.split('_')[0]}-${100 + index}`,
            line: line.properties.name,
            direction: Math.random() > 0.5 ? 'Eastbound' : 'Westbound',
            speed: `${Math.floor(Math.random() * 20) + 35} km/h`,
            type: 'train'
          },
          geometry: {
            type: 'Point',
            coordinates: position
          }
        });
      }
    });

    return {
      type: 'FeatureCollection',
      features: trains
    };
  }

  calculateRidership() {
    const lineTypes = ['RED', 'BLUE', 'YELLOW', 'GREEN', 'VIOLET', 'PINK'];
    return lineTypes.map(line => ({
      name: `${line.charAt(0) + line.slice(1).toLowerCase()} Line`,
      stations: Math.floor(Math.random() * 40) + 20,
      status: 'operational',
      ridership: Math.floor(Math.random() * 400000) + 300000
    }));
  }

  calculateStats() {
    return {
      totalStations: this.data.stops.length,
      activeSevices: this.data.routes.length,
      dailyRidership: 3200000,
      networkLength: 391
    };
  }

  getMockData() {
    // Fallback mock data if GTFS loading fails
    return {
      stations: {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: { 
              name: 'Rajiv Chowk', 
              lines: ['Red Line', 'Blue Line'],
              type: 'station',
              crowdLevel: 'High',
              nextTrain: '2 min'
            },
            geometry: { type: 'Point', coordinates: [77.2090, 28.6329] }
          }
        ]
      },
      lines: { type: 'FeatureCollection', features: [] },
      trains: { type: 'FeatureCollection', features: [] },
      ridership: [],
      stats: {
        totalStations: 285,
        activeSevices: 10,
        dailyRidership: 3200000,
        networkLength: 391
      }
    };
  }
}
