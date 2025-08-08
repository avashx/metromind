import toGeoJSON from '@mapbox/togeojson';

class KMLService {
  constructor() {
    this.loadedData = {};
    this.isLoading = false;
  }

  // Load and parse KML file
  async loadKML(filePath, fileName) {
    try {
      this.isLoading = true;
      
      // Fetch the KML file
      const response = await fetch(filePath);
      if (!response.ok) {
        throw new Error(`Failed to load ${fileName}: ${response.statusText}`);
      }
      
      const kmlText = await response.text();
      
      // Parse KML to DOM
      const parser = new DOMParser();
      const kmlDom = parser.parseFromString(kmlText, 'text/xml');
      
      // Convert to GeoJSON
      const geoJSON = toGeoJSON.kml(kmlDom);
      
      // Store the data
      this.loadedData[fileName] = {
        geoJSON,
        originalKML: kmlText,
        loadedAt: new Date(),
        featureCount: geoJSON.features ? geoJSON.features.length : 0
      };
      
      console.log(`✅ Loaded ${fileName}: ${this.loadedData[fileName].featureCount} features`);
      return geoJSON;
      
    } catch (error) {
      console.error(`❌ Error loading ${fileName}:`, error);
      throw error;
    } finally {
      this.isLoading = false;
    }
  }

  // Load all Delhi Metro KML files
  async loadAllMetroData() {
    const kmlFiles = [
      { path: '/data/delhi_metro_stations.kml', name: 'stations' },
      { path: '/data/delhi-metro-lines.kml', name: 'lines' },
      { path: '/data/delhi_metro_ug_line.kml', name: 'underground' },
      { path: '/data/delhi_metro_depot.kml', name: 'depots' },
      { path: '/data/delhi_metro_parking.kml', name: 'parking' }
    ];

    const results = {};
    const errors = [];

    for (const file of kmlFiles) {
      try {
        const geoJSON = await this.loadKML(file.path, file.name);
        results[file.name] = geoJSON;
      } catch (error) {
        errors.push({ file: file.name, error: error.message });
        console.warn(`⚠️ Could not load ${file.name}, using fallback data`);
        
        // Provide fallback data
        results[file.name] = this.getFallbackData(file.name);
      }
    }

    if (errors.length > 0) {
      console.warn('Some KML files could not be loaded:', errors);
    }

    return results;
  }

  // Get specific layer data
  getLayerData(layerName) {
    return this.loadedData[layerName];
  }

  // Get all loaded data
  getAllData() {
    return this.loadedData;
  }

  // Check if data is loaded
  isDataLoaded(layerName) {
    return !!(this.loadedData[layerName]);
  }

  // Get layer statistics
  getLayerStats() {
    const stats = {};
    Object.keys(this.loadedData).forEach(key => {
      const data = this.loadedData[key];
      stats[key] = {
        featureCount: data.featureCount,
        loadedAt: data.loadedAt,
        hasGeometry: data.geoJSON && data.geoJSON.features && data.geoJSON.features.length > 0
      };
    });
    return stats;
  }

  // Generate fallback data when KML files are not available
  getFallbackData(layerName) {
    switch (layerName) {
      case 'stations':
        return this.generateFallbackStations();
      case 'lines':
        return this.generateFallbackLines();
      case 'underground':
        return this.generateFallbackUnderground();
      case 'depots':
        return this.generateFallbackDepots();
      case 'parking':
        return this.generateFallbackParking();
      default:
        return { type: 'FeatureCollection', features: [] };
    }
  }

  generateFallbackStations() {
    // Sample Delhi Metro stations
    const stations = [
      { name: 'Rajiv Chowk', lat: 28.6328, lng: 77.2197, line: 'Blue/Yellow' },
      { name: 'Connaught Place', lat: 28.6315, lng: 77.2167, line: 'Yellow' },
      { name: 'Kashmere Gate', lat: 28.6667, lng: 77.2306, line: 'Red/Yellow' },
      { name: 'New Delhi', lat: 28.6430, lng: 77.2194, line: 'Yellow/Airport Express' },
      { name: 'Dwarka Sector 21', lat: 28.5521, lng: 77.0587, line: 'Blue' },
      { name: 'Noida City Centre', lat: 28.5746, lng: 77.3562, line: 'Blue' },
      { name: 'Huda City Centre', lat: 28.4595, lng: 77.0266, line: 'Yellow' },
      { name: 'Inderlok', lat: 28.6736, lng: 77.1686, line: 'Green' },
      { name: 'Mundka', lat: 28.6836, lng: 77.0325, line: 'Green' },
      { name: 'Badarpur', lat: 28.4933, lng: 77.3008, line: 'Violet' }
    ];

    return {
      type: 'FeatureCollection',
      features: stations.map((station, index) => ({
        type: 'Feature',
        id: index,
        properties: {
          name: station.name,
          line: station.line,
          type: 'station'
        },
        geometry: {
          type: 'Point',
          coordinates: [station.lng, station.lat]
        }
      }))
    };
  }

  generateFallbackLines() {
    // Sample metro line data
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            name: 'Blue Line',
            color: '#0066CC'
          },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.0587, 28.5521], // Dwarka Sector 21
              [77.2197, 28.6328], // Rajiv Chowk
              [77.3562, 28.5746]  // Noida City Centre
            ]
          }
        },
        {
          type: 'Feature',
          properties: {
            name: 'Yellow Line',
            color: '#FFFF00'
          },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.0266, 28.4595], // Huda City Centre
              [77.2197, 28.6328], // Rajiv Chowk
              [77.2306, 28.6667]  // Kashmere Gate
            ]
          }
        }
      ]
    };
  }

  generateFallbackUnderground() {
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            name: 'Central Delhi Underground',
            type: 'underground'
          },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.2090, 28.6280],
              [77.2197, 28.6328],
              [77.2304, 28.6376]
            ]
          }
        }
      ]
    };
  }

  generateFallbackDepots() {
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            name: 'Shastri Park Depot',
            type: 'depot'
          },
          geometry: {
            type: 'Point',
            coordinates: [77.2500, 28.6600]
          }
        },
        {
          type: 'Feature',
          properties: {
            name: 'Mundka Depot',
            type: 'depot'
          },
          geometry: {
            type: 'Point',
            coordinates: [77.0325, 28.6836]
          }
        }
      ]
    };
  }

  generateFallbackParking() {
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            name: 'Rajiv Chowk Parking',
            type: 'parking',
            capacity: 200
          },
          geometry: {
            type: 'Point',
            coordinates: [77.2197, 28.6328]
          }
        },
        {
          type: 'Feature',
          properties: {
            name: 'Kashmere Gate Parking',
            type: 'parking',
            capacity: 150
          },
          geometry: {
            type: 'Point',
            coordinates: [77.2306, 28.6667]
          }
        }
      ]
    };
  }

  // Clear all loaded data
  clearData() {
    this.loadedData = {};
  }

  // Get loading status
  getLoadingStatus() {
    return this.isLoading;
  }
}

// Create singleton instance
export const kmlService = new KMLService();
export default kmlService;
