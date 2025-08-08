import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { kmlService } from '../services/kmlService';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const MetroKMLMap = ({ 
  height = '400px', 
  showStations = true, 
  showLines = true, 
  showUnderground = true, 
  showDepots = false, 
  showParking = false,
  onStationClick = null,
  selectedStation = null,
  realTimeTrains = []
}) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersRef = useRef({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    initializeMap();
    loadKMLData();
    
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    updateLayerVisibility();
  }, [showStations, showLines, showUnderground, showDepots, showParking]);

  useEffect(() => {
    updateRealTimeTrains();
  }, [realTimeTrains]);

  const initializeMap = () => {
    if (mapInstanceRef.current) return;

    // Initialize map centered on Delhi
    mapInstanceRef.current = L.map(mapRef.current, {
      center: [28.6139, 77.2090], // Delhi center
      zoom: 11,
      zoomControl: true,
      attributionControl: false
    });

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(mapInstanceRef.current);

    // Initialize layer groups
    layersRef.current = {
      stations: L.layerGroup(),
      lines: L.layerGroup(),
      underground: L.layerGroup(),
      depots: L.layerGroup(),
      parking: L.layerGroup(),
      trains: L.layerGroup()
    };

    // Add layers to map
    Object.values(layersRef.current).forEach(layer => {
      layer.addTo(mapInstanceRef.current);
    });
  };

  const loadKMLData = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);

      const data = await kmlService.loadAllMetroData();
      
      // Process each layer
      if (data.stations) processStationsLayer(data.stations);
      if (data.lines) processLinesLayer(data.lines);
      if (data.underground) processUndergroundLayer(data.underground);
      if (data.depots) processDepotsLayer(data.depots);
      if (data.parking) processParkingLayer(data.parking);

      console.log('✅ All KML data loaded successfully');
      
    } catch (error) {
      console.error('❌ Error loading KML data:', error);
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const processStationsLayer = (geoJSON) => {
    const stationsLayer = layersRef.current.stations;
    stationsLayer.clearLayers();

    if (!geoJSON.features) return;

    geoJSON.features.forEach(feature => {
      if (feature.geometry.type === 'Point') {
        const [lng, lat] = feature.geometry.coordinates;
        const properties = feature.properties || {};
        
        // Validate coordinates before creating marker
        if (typeof lat !== 'number' || typeof lng !== 'number' || 
            isNaN(lat) || isNaN(lng) || 
            lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          console.warn('Invalid station coordinates:', feature);
          return; // Skip this station
        }
        
        // Create custom station marker
        const stationIcon = L.divIcon({
          className: 'metro-station-marker',
          html: `<div class="station-icon ${selectedStation === properties.name ? 'selected' : ''}" 
                      style="background-color: ${getLineColor(properties.line || 'default')}">
                   <i class="fas fa-subway"></i>
                 </div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        });

        const marker = L.marker([lat, lng], { icon: stationIcon })
          .bindPopup(createStationPopup(properties))
          .on('click', () => {
            if (onStationClick) {
              onStationClick({
                name: properties.name,
                line: properties.line,
                coordinates: [lat, lng],
                ...properties
              });
            }
          });

        stationsLayer.addLayer(marker);
      }
    });
  };

  const processLinesLayer = (geoJSON) => {
    const linesLayer = layersRef.current.lines;
    linesLayer.clearLayers();

    if (!geoJSON.features) return;

    geoJSON.features.forEach(feature => {
      if (feature.geometry.type === 'LineString' || feature.geometry.type === 'MultiLineString') {
        const properties = feature.properties || {};
        const color = properties.color || getLineColor(properties.name || 'default');
        
        const lineStyle = {
          color: color,
          weight: 4,
          opacity: 0.8,
          smoothFactor: 1
        };

        let coordinates;
        if (feature.geometry.type === 'LineString') {
          coordinates = feature.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        } else {
          coordinates = feature.geometry.coordinates[0].map(coord => [coord[1], coord[0]]);
        }

        const polyline = L.polyline(coordinates, lineStyle)
          .bindPopup(createLinePopup(properties));

        linesLayer.addLayer(polyline);
      }
    });
  };

  const processUndergroundLayer = (geoJSON) => {
    const undergroundLayer = layersRef.current.underground;
    undergroundLayer.clearLayers();

    if (!geoJSON.features) return;

    geoJSON.features.forEach(feature => {
      if (feature.geometry.type === 'LineString') {
        const coordinates = feature.geometry.coordinates.map(coord => [coord[1], coord[0]]);
        const properties = feature.properties || {};
        
        const undergroundStyle = {
          color: '#666666',
          weight: 3,
          opacity: 0.6,
          dashArray: '10, 5'
        };

        const polyline = L.polyline(coordinates, undergroundStyle)
          .bindPopup(createUndergroundPopup(properties));

        undergroundLayer.addLayer(polyline);
      }
    });
  };

  const processDepotsLayer = (geoJSON) => {
    const depotsLayer = layersRef.current.depots;
    depotsLayer.clearLayers();

    if (!geoJSON.features) return;

    geoJSON.features.forEach(feature => {
      if (feature.geometry.type === 'Point') {
        const [lng, lat] = feature.geometry.coordinates;
        const properties = feature.properties || {};
        
        // Validate coordinates before creating marker
        if (typeof lat !== 'number' || typeof lng !== 'number' || 
            isNaN(lat) || isNaN(lng) || 
            lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          console.warn('Invalid depot coordinates:', feature);
          return; // Skip this depot
        }
        
        const depotIcon = L.divIcon({
          className: 'metro-depot-marker',
          html: '<div class="depot-icon"><i class="fas fa-warehouse"></i></div>',
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });

        const marker = L.marker([lat, lng], { icon: depotIcon })
          .bindPopup(createDepotPopup(properties));

        depotsLayer.addLayer(marker);
      }
    });
  };

  const processParkingLayer = (geoJSON) => {
    const parkingLayer = layersRef.current.parking;
    parkingLayer.clearLayers();

    if (!geoJSON.features) return;

    geoJSON.features.forEach(feature => {
      if (feature.geometry.type === 'Point') {
        const [lng, lat] = feature.geometry.coordinates;
        const properties = feature.properties || {};
        
        // Validate coordinates before creating marker
        if (typeof lat !== 'number' || typeof lng !== 'number' || 
            isNaN(lat) || isNaN(lng) || 
            lat < -90 || lat > 90 || lng < -180 || lng > 180) {
          console.warn('Invalid parking coordinates:', feature);
          return; // Skip this parking facility
        }
        
        const parkingIcon = L.divIcon({
          className: 'metro-parking-marker',
          html: '<div class="parking-icon"><i class="fas fa-parking"></i></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        });

        const marker = L.marker([lat, lng], { icon: parkingIcon })
          .bindPopup(createParkingPopup(properties));

        parkingLayer.addLayer(marker);
      }
    });
  };

  const updateRealTimeTrains = () => {
    const trainsLayer = layersRef.current.trains;
    trainsLayer.clearLayers();

    realTimeTrains.forEach(train => {
      // Validate coordinates before creating marker
      if (!train || typeof train.lat !== 'number' || typeof train.lng !== 'number' || 
          isNaN(train.lat) || isNaN(train.lng) || 
          train.lat < -90 || train.lat > 90 || train.lng < -180 || train.lng > 180) {
        console.warn('Invalid train coordinates:', train);
        return; // Skip this train
      }

      const trainIcon = L.divIcon({
        className: 'metro-train-marker',
        html: `<div class="train-icon" style="background-color: ${getLineColor(train.line)}">
                 <i class="fas fa-train"></i>
               </div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      });

      const marker = L.marker([train.lat, train.lng], { icon: trainIcon })
        .bindPopup(createTrainPopup(train));

      trainsLayer.addLayer(marker);
    });
  };

  const updateLayerVisibility = () => {
    if (!mapInstanceRef.current || !layersRef.current) return;

    const map = mapInstanceRef.current;
    const layers = layersRef.current;

    // Toggle layer visibility
    showStations ? map.addLayer(layers.stations) : map.removeLayer(layers.stations);
    showLines ? map.addLayer(layers.lines) : map.removeLayer(layers.lines);
    showUnderground ? map.addLayer(layers.underground) : map.removeLayer(layers.underground);
    showDepots ? map.addLayer(layers.depots) : map.removeLayer(layers.depots);
    showParking ? map.addLayer(layers.parking) : map.removeLayer(layers.parking);
  };

  // Popup creation functions
  const createStationPopup = (properties) => {
    return `
      <div class="metro-popup">
        <h3>${properties.name || 'Unknown Station'}</h3>
        <p><strong>Line:</strong> ${properties.line || 'Unknown'}</p>
        <p><strong>Type:</strong> Metro Station</p>
        ${properties.description ? `<p>${properties.description}</p>` : ''}
      </div>
    `;
  };

  const createLinePopup = (properties) => {
    return `
      <div class="metro-popup">
        <h3>${properties.name || 'Metro Line'}</h3>
        <p><strong>Type:</strong> Metro Line</p>
        ${properties.description ? `<p>${properties.description}</p>` : ''}
      </div>
    `;
  };

  const createUndergroundPopup = (properties) => {
    return `
      <div class="metro-popup">
        <h3>${properties.name || 'Underground Section'}</h3>
        <p><strong>Type:</strong> Underground Line</p>
        ${properties.description ? `<p>${properties.description}</p>` : ''}
      </div>
    `;
  };

  const createDepotPopup = (properties) => {
    return `
      <div class="metro-popup">
        <h3>${properties.name || 'Metro Depot'}</h3>
        <p><strong>Type:</strong> Train Depot</p>
        ${properties.description ? `<p>${properties.description}</p>` : ''}
      </div>
    `;
  };

  const createParkingPopup = (properties) => {
    return `
      <div class="metro-popup">
        <h3>${properties.name || 'Metro Parking'}</h3>
        <p><strong>Type:</strong> Parking Facility</p>
        ${properties.capacity ? `<p><strong>Capacity:</strong> ${properties.capacity} vehicles</p>` : ''}
        ${properties.description ? `<p>${properties.description}</p>` : ''}
      </div>
    `;
  };

  const createTrainPopup = (train) => {
    return `
      <div class="metro-popup">
        <h3>Train ${train.id}</h3>
        <p><strong>Line:</strong> ${train.line}</p>
        <p><strong>Direction:</strong> ${train.direction}</p>
        <p><strong>Next Station:</strong> ${train.nextStation}</p>
        <p><strong>Crowd Level:</strong> ${train.crowdLevel}/5</p>
      </div>
    `;
  };

  // Helper function to get line colors
  const getLineColor = (lineName) => {
    const colors = {
      'red': '#FF0000',
      'blue': '#0066CC',
      'yellow': '#FFFF00',
      'green': '#00FF00',
      'violet': '#8B00FF',
      'pink': '#FF69B4',
      'magenta': '#FF00FF',
      'orange': '#FFA500',
      'default': '#666666'
    };
    
    const lowerName = (lineName || '').toLowerCase();
    for (const color in colors) {
      if (lowerName.includes(color)) {
        return colors[color];
      }
    }
    return colors.default;
  };

  if (loadError) {
    return (
      <div className="map-error" style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', border: '1px solid #ddd', borderRadius: '8px' }}>
        <div className="text-center">
          <p className="text-red-600 font-medium">Failed to load map data</p>
          <p className="text-sm text-gray-500">{loadError}</p>
          <button 
            onClick={loadKMLData}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div className="absolute top-2 left-2 z-1000 bg-white px-3 py-1 rounded shadow">
          <span className="text-sm">Loading metro data...</span>
        </div>
      )}
      
      <div 
        ref={mapRef} 
        style={{ height, width: '100%' }}
        className="rounded-lg overflow-hidden"
      />
      
      <style jsx>{`
        .metro-station-marker .station-icon {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 8px;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        
        .metro-station-marker .station-icon.selected {
          border-color: #ff4444;
          box-shadow: 0 2px 8px rgba(255,68,68,0.6);
        }
        
        .metro-depot-marker .depot-icon {
          width: 20px;
          height: 20px;
          background-color: #8B4513;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 10px;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        
        .metro-parking-marker .parking-icon {
          width: 16px;
          height: 16px;
          background-color: #4169E1;
          border-radius: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 8px;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        
        .metro-train-marker .train-icon {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 6px;
          border: 1px solid white;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        
        .metro-popup {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        }
        
        .metro-popup h3 {
          margin: 0 0 8px 0;
          font-size: 14px;
          font-weight: 600;
        }
        
        .metro-popup p {
          margin: 4px 0;
          font-size: 12px;
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
};

export default MetroKMLMap;
