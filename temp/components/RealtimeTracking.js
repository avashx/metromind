import React, { useState, useEffect } from 'react';
import { Train, Clock, MapPin, Activity, RefreshCw, AlertCircle } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useSocket } from '../contexts/SocketContext';
import MetroKMLMap from './MetroKMLMap';

const RealtimeTracking = () => {
  const { stations, routes, realtimeData, loading } = useData();
  const { isConnected, realtimeData: socketData } = useSocket();
  const [selectedLine, setSelectedLine] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Get current trains data (from socket or API)
  const currentTrains = socketData?.trains || realtimeData?.trains || [];
  
  // Filter trains by selected line
  const filteredTrains = selectedLine === 'all' 
    ? currentTrains 
    : currentTrains.filter(train => train.route === selectedLine);

  const getStatusColor = (status) => {
    switch (status) {
      case 'ON_TIME': return 'bg-green-100 text-green-800';
      case 'DELAYED': return 'bg-red-100 text-red-800';
      case 'APPROACHING': return 'bg-yellow-100 text-yellow-800';
      case 'AT_STATION': return 'bg-blue-100 text-blue-800';
      case 'DEPARTED': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOccupancyColor = (occupancy) => {
    if (occupancy < 30) return 'bg-green-500';
    if (occupancy < 60) return 'bg-yellow-500';
    if (occupancy < 85) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Real-time Train Tracking
          </h1>
          <p className="text-gray-600">
            Live positions and status of Delhi Metro trains
          </p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          {/* Connection Status */}
          <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm ${
            isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`}></div>
            <span>{isConnected ? 'Live' : 'Offline'}</span>
          </div>
          
          {/* Auto Refresh Toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center space-x-1 px-3 py-1 rounded-md text-sm ${
              autoRefresh ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
            }`}
          >
            <RefreshCw className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            <span>Auto-refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Trains</p>
              <p className="text-2xl font-bold text-gray-900">{currentTrains.length}</p>
            </div>
            <Train className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">On Time</p>
              <p className="text-2xl font-bold text-green-600">
                {currentTrains.filter(t => t.status === 'ON_TIME').length}
              </p>
            </div>
            <Clock className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Delayed</p>
              <p className="text-2xl font-bold text-red-600">
                {currentTrains.filter(t => t.status === 'DELAYED').length}
              </p>
            </div>
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Occupancy</p>
              <p className="text-2xl font-bold text-purple-600">
                {currentTrains.length > 0 
                  ? Math.round(currentTrains.reduce((sum, t) => sum + t.occupancy, 0) / currentTrains.length)
                  : 0}%
              </p>
            </div>
            <Activity className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-blue-600" />
                <span>Live Train Map</span>
              </div>
              
              {/* Line Filter */}
              <select
                value={selectedLine}
                onChange={(e) => setSelectedLine(e.target.value)}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md"
              >
                <option value="all">All Lines</option>
                {routes.map(route => (
                  <option key={route.id} value={route.id}>
                    {route.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="h-96">
              <MetroKMLMap 
                height="600px"
                showStations={true}
                showLines={true}
                showUnderground={true}
                showDepots={true}
                showParking={true}
                realTimeTrains={realtimeData?.trains || []}
              />
            </div>
          </div>
        </div>

        {/* Train List */}
        <div className="space-y-4">
          <div className="card">
            <div className="card-header">
              Active Trains ({filteredTrains.length})
            </div>
            
            <div className="max-h-96 overflow-y-auto space-y-3">
              {filteredTrains.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Train className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No trains found</p>
                  <p className="text-sm">
                    {selectedLine !== 'all' ? 'Try selecting a different line' : 'Check connection status'}
                  </p>
                </div>
              ) : (
                filteredTrains.map((train) => (
                  <div key={train.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{train.trainNumber}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(train.status)}`}>
                        {train.status.replace('_', ' ')}
                      </span>
                    </div>
                    
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Route:</span>
                        <span className="font-medium">{train.routeName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Current:</span>
                        <span className="font-medium">{train.currentStation}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Next:</span>
                        <span className="font-medium">{train.nextStation}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Occupancy:</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-12 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getOccupancyColor(train.occupancy)}`}
                              style={{ width: `${train.occupancy}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-medium">{train.occupancy}%</span>
                        </div>
                      </div>
                      {train.delay > 0 && (
                        <div className="flex justify-between">
                          <span>Delay:</span>
                          <span className="font-medium text-red-600">{train.delay} min</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="text-xs text-gray-500 mt-2">
                      Updated: {new Date(train.lastUpdated).toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-yellow-800 mb-1">Data Disclaimer</h3>
            <p className="text-sm text-yellow-700">
              Real-time train positions are estimated based on schedule data and may not reflect actual conditions. 
              Delays and occupancy data are approximated. For official information, please refer to Delhi Metro's 
              official channels.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealtimeTracking;
