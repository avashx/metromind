import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import StatsCard from './StatsCard';
import { AlertTriangle, MapPin, Train, Activity, Clock, BarChart3, AlertCircle } from 'lucide-react';
import MetroKMLMap from './MetroKMLMap';
import CrowdDensityChart from './CrowdDensityChart';

const Dashboard = () => {
  const { 
    stations, 
    realtimeData, 
    crowdData, 
    historicalData, 
    loading, 
    error 
  } = useData();

  const [selectedMetric, setSelectedMetric] = useState('ridership');

  // Mock data for demonstration - replace with real data when available
  const trains = realtimeData?.trains || [];
  const alerts = realtimeData?.alerts || [];
  const stats = {
    totalTrains: trains.length || 248,
    activeStations: stations.length || 285,
    alerts: alerts.length || 3,
    onTimePerformance: '94.2%'
  };

  // Recent alerts for display
  const recentAlerts = alerts?.slice(0, 3) || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600">Error loading dashboard: {error}</p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <div className="glass-card p-8 mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary mb-4">
          Welcome to MetroMind
        </h1>
        <p className="text-lg text-neutral-600 max-w-3xl mx-auto">
          Your comprehensive platform for Delhi Metro analytics, real-time tracking, 
          and intelligent insights. Monitor train movements, analyze crowd patterns, 
          and stay updated with the latest network information.
        </p>
      </div>

      {/* Statistics Grid */}
      <div className="dashboard-grid">
        <StatsCard
          title="Total Trains"
          value={stats.totalTrains.toString()}
          change="+5.2%"
          icon={Train}
          trend="up"
          color="blue"
        />
        <StatsCard
          title="Active Stations"
          value={stats.activeStations.toString()}
          change="+2.1%"
          icon={MapPin}
          trend="up"
          color="green"
        />
        <StatsCard
          title="Current Alerts"
          value={stats.alerts.toString()}
          change="-1"
          icon={AlertTriangle}
          trend="down"
          color="orange"
        />
        <StatsCard
          title="On-Time Performance"
          value={stats.onTimePerformance}
          change="+1.5%"
          icon={Clock}
          trend="up"
          color="purple"
        />
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid-2col">
        {/* Left Column - Map */}
        <div className="glass-card p-6">
          <h3 className="flex items-center space-x-2 mb-4">
            <MapPin className="h-5 w-5 text-accent" />
            <span className="text-primary font-semibold">Delhi Metro Network</span>
          </h3>
          <div className="map-container">
            <MetroKMLMap />
          </div>
        </div>

        {/* Right Column - Real-time & Alerts */}
        <div className="space-y-6">
          {/* Real-time Tracking */}
          <div className="glass-card p-6">
            <h3 className="flex items-center space-x-2 mb-4">
              <Activity className="h-5 w-5 text-accent" />
              <span className="text-primary font-semibold">Real-Time Tracking</span>
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-primary">Blue Line</span>
                </div>
                <span className="text-xs text-green-500">On Time</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-primary">Yellow Line</span>
                </div>
                <span className="text-xs text-yellow-500">2 min delay</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-primary">Red Line</span>
                </div>
                <span className="text-xs text-green-500">On Time</span>
              </div>
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="glass-card p-6">
            <h3 className="flex items-center space-x-2 mb-4">
              <AlertTriangle className="h-5 w-5 text-accent" />
              <span className="text-primary font-semibold">Recent Alerts</span>
            </h3>
            <div className="space-y-3">
              {recentAlerts.length > 0 ? (
                recentAlerts.map((alert, index) => (
                  <div 
                    key={index}
                    className="alert-item"
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`alert-status ${alert.severity === 'high' ? 'alert-status-high' : 
                        alert.severity === 'medium' ? 'alert-status-medium' : 'alert-status-low'}`}>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-primary">
                          {alert.title || alert.message}
                        </p>
                        <p className="text-xs text-neutral-500 mt-1">
                          {alert.line} • {alert.time || 'Just now'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-neutral-500">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No recent alerts</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      <div className="glass-card p-6 mt-8">
        <h3 className="flex items-center space-x-2 mb-4">
          <BarChart3 className="h-5 w-5 text-accent" />
          <span className="text-primary font-semibold">Crowd Density Trends (Last 24 Hours)</span>
        </h3>
        <CrowdDensityChart />
      </div>
    </div>
  );
};

export default Dashboard;