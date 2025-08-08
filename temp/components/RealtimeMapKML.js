import React, { useState, useEffect } from 'react';
import { MapPin, Search, Filter } from 'lucide-react';
import MetroKMLMap from './MetroKMLMap';
import { useData } from '../contexts/DataContext';
import { useSocket } from '../contexts/SocketContext';

const RealtimeMap = ({ height = '400px' }) => {
  const { stations, realtimeData, loading } = useData();
  const { socket, connected } = useSocket();
  const [selectedStation, setSelectedStation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLine, setSelectedLine] = useState('all');
  const [mapLayers, setMapLayers] = useState({
    stations: true,
    lines: true,
    underground: true,
    depots: false,
    parking: false
  });

  const metroLines = [
    { id: 'all', name: 'All Lines', color: '#666666' },
    { id: 'red', name: 'Red Line', color: '#FF0000' },
    { id: 'blue', name: 'Blue Line', color: '#0066CC' },
    { id: 'yellow', name: 'Yellow Line', color: '#FFFF00' },
    { id: 'green', name: 'Green Line', color: '#00FF00' },
    { id: 'violet', name: 'Violet Line', color: '#8B00FF' },
    { id: 'pink', name: 'Pink Line', color: '#FF69B4' },
    { id: 'magenta', name: 'Magenta Line', color: '#FF00FF' },
    { id: 'orange', name: 'Orange Line', color: '#FFA500' }
  ];

  // Filter stations based on search and line selection
  const filteredStations = stations.filter(station => {
    const matchesSearch = station.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLine = selectedLine === 'all' || 
                       (station.line && station.line.toLowerCase().includes(selectedLine.toLowerCase()));
    return matchesSearch && matchesLine;
  });

  const handleStationClick = (station) => {
    setSelectedStation(station);
    console.log('Station selected:', station);
  };

  const handleLayerToggle = (layerName) => {
    setMapLayers(prev => ({
      ...prev,
      [layerName]: !prev[layerName]
    }));
  };

  // Prepare real-time train data for the map
  const realTimeTrains = realtimeData?.trains || [];

  return (
    <div className="space-y-4">
      {/* Map Controls */}
      <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-4">
          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search stations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Line Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-600" />
            <select
              value={selectedLine}
              onChange={(e) => setSelectedLine(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {metroLines.map(line => (
                <option key={line.id} value={line.id}>
                  {line.name}
                </option>
              ))}
            </select>
          </div>

          {/* Connection Status */}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-600">
              {connected ? 'Real-time Connected' : 'Connecting...'}
            </span>
          </div>
        </div>

        {/* Layer Controls */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Map Layers</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(mapLayers).map(([layer, visible]) => (
              <button
                key={layer}
                onClick={() => handleLayerToggle(layer)}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                  visible
                    ? 'bg-blue-100 text-blue-700 border-blue-300'
                    : 'bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200'
                }`}
              >
                {layer.charAt(0).toUpperCase() + layer.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <MetroKMLMap
          height={height}
          showStations={mapLayers.stations}
          showLines={mapLayers.lines}
          showUnderground={mapLayers.underground}
          showDepots={mapLayers.depots}
          showParking={mapLayers.parking}
          onStationClick={handleStationClick}
          selectedStation={selectedStation?.name}
          realTimeTrains={realTimeTrains}
        />
      </div>

      {/* Station Info Panel */}
      {selectedStation && (
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-blue-600" />
            {selectedStation.name}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Line</p>
              <p className="font-medium">{selectedStation.line || 'Unknown'}</p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600">Coordinates</p>
              <p className="font-medium text-xs">
                {selectedStation.coordinates ? 
                  `${selectedStation.coordinates[0].toFixed(4)}, ${selectedStation.coordinates[1].toFixed(4)}` 
                  : 'Unknown'
                }
              </p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600">Type</p>
              <p className="font-medium">Metro Station</p>
            </div>
          </div>

          {selectedStation.description && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600">{selectedStation.description}</p>
            </div>
          )}
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div className="text-center py-4">
          <div className="inline-flex items-center space-x-2">
            <div className="loading-spinner"></div>
            <span className="text-gray-600">Loading metro data...</span>
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchTerm && (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">
              Search Results ({filteredStations.length})
            </h3>
          </div>
          
          <div className="max-h-64 overflow-y-auto">
            {filteredStations.length > 0 ? (
              filteredStations.slice(0, 10).map((station, index) => (
                <button
                  key={index}
                  onClick={() => handleStationClick(station)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                >
                  <div className="font-medium text-gray-900">{station.name}</div>
                  <div className="text-sm text-gray-600">{station.line}</div>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-gray-500">
                No stations found matching "{searchTerm}"
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RealtimeMap;
