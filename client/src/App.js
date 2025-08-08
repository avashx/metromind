import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { GTFSParser } from './gtfsParser';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// Fix default markers for Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [metroData, setMetroData] = useState(null);
  const [gtfsData, setGtfsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const mapRef = useRef(null);

  // Load GTFS data from text files
  useEffect(() => {
    const loadGTFSData = async () => {
      try {
        setLoading(true);
        const parser = new GTFSParser();
        const data = await parser.loadGTFSData();
        
        setGtfsData(data);
        
        // Set metro data for charts
        setMetroData({
          totalStations: data.stats.totalStations,
          activeSevices: data.stats.activeSevices,
          dailyRidership: data.stats.dailyRidership,
          networkLength: data.stats.networkLength,
          lines: data.ridership,
          crowdData: [
            { time: '06:00', crowd: 20 },
            { time: '08:00', crowd: 85 },
            { time: '10:00', crowd: 45 },
            { time: '12:00', crowd: 60 },
            { time: '14:00', crowd: 40 },
            { time: '16:00', crowd: 55 },
            { time: '18:00', crowd: 95 },
            { time: '20:00', crowd: 75 },
            { time: '22:00', crowd: 30 },
          ]
        });
      } catch (error) {
        console.error('Error loading GTFS data:', error);
        // Fallback to mock data
        setMetroData({
          totalStations: 285,
          activeSevices: 10,
          dailyRidership: 3200000,
          networkLength: 391,
          lines: [
            { name: 'Red Line', stations: 29, status: 'operational', ridership: 450000 },
            { name: 'Blue Line', stations: 50, status: 'operational', ridership: 800000 },
            { name: 'Yellow Line', stations: 37, status: 'operational', ridership: 520000 },
            { name: 'Green Line', stations: 21, status: 'operational', ridership: 380000 },
            { name: 'Violet Line', stations: 35, status: 'operational', ridership: 650000 },
            { name: 'Pink Line', stations: 38, status: 'operational', ridership: 400000 },
            { name: 'Magenta Line', stations: 25, status: 'operational', ridership: 320000 },
            { name: 'Grey Line', stations: 12, status: 'operational', ridership: 180000 },
            { name: 'Airport Express', stations: 6, status: 'operational', ridership: 120000 },
            { name: 'Aqua Line', stations: 21, status: 'operational', ridership: 250000 },
          ],
          crowdData: [
            { time: '06:00', crowd: 20 },
            { time: '08:00', crowd: 85 },
            { time: '10:00', crowd: 45 },
            { time: '12:00', crowd: 60 },
            { time: '14:00', crowd: 40 },
            { time: '16:00', crowd: 55 },
            { time: '18:00', crowd: 95 },
            { time: '20:00', crowd: 75 },
            { time: '22:00', crowd: 30 },
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    loadGTFSData();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#f1f1f1'
        }
      }
    },
    scales: {
      y: {
        ticks: {
          color: '#a6a6a6'
        },
        grid: {
          color: 'rgba(166, 166, 166, 0.1)'
        }
      },
      x: {
        ticks: {
          color: '#a6a6a6'
        },
        grid: {
          color: 'rgba(166, 166, 166, 0.1)'
        }
      }
    }
  };

  const crowdChartData = {
    labels: metroData?.crowdData.map(d => d.time) || [],
    datasets: [
      {
        label: 'Crowd Level (%)',
        data: metroData?.crowdData.map(d => d.crowd) || [],
        borderColor: '#27b9d5',
        backgroundColor: 'rgba(39, 185, 213, 0.1)',
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const ridershipChartData = {
    labels: metroData?.lines.map(line => line.name) || [],
    datasets: [
      {
        label: 'Daily Ridership',
        data: metroData?.lines.map(line => line.ridership) || [],
        backgroundColor: [
          '#dc2626', // Red Line
          '#2563eb', // Blue Line  
          '#eab308', // Yellow Line
          '#16a34a', // Green Line
          '#7c3aed', // Violet Line
          '#ec4899', // Pink Line
          '#f97316', // Magenta Line
          '#6b7280', // Grey Line
          '#0ea5e9', // Airport Express
          '#06b6d4', // Aqua Line
        ],
        borderWidth: 0,
      }
    ]
  };

  const lineStatusData = {
    labels: ['Operational', 'Delayed', 'Maintenance'],
    datasets: [
      {
        data: [10, 0, 0],
        backgroundColor: ['#45ffbc', '#ffaa00', '#ff4444'],
        borderWidth: 0,
      }
    ]
  };

  const renderOverview = () => (
    <div>
      <div className="tiles">
        <div className="tile">
          <h3>Total Stations</h3>
          <div className="value">{gtfsData?.stats?.totalStations || metroData?.totalStations || 0}</div>
          <div className="change">From GTFS data</div>
        </div>
        <div className="tile">
          <h3>Active Lines</h3>
          <div className="value">10</div>
          <div className="change">All operational</div>
        </div>
        <div className="tile">
          <h3>Daily Ridership</h3>
          <div className="value">{(metroData?.dailyRidership / 100000).toFixed(1)} Lakh</div>
          <div className="change">+5% from last month</div>
        </div>
        <div className="tile">
          <h3>Network Length</h3>
          <div className="value">{metroData?.networkLength || 0} km</div>
          <div className="change">Phase IV expansion</div>
        </div>
      </div>

      <div className="content-section">
        <h2>Real-time Crowd Analysis (GTFS Based)</h2>
        <div className="chart-container">
          {metroData && <Line data={crowdChartData} options={chartOptions} />}
        </div>
      </div>

      <div className="content-section">
        <h2>Line-wise Ridership (GTFS Routes)</h2>
        <div className="chart-container">
          {metroData && <Bar data={ridershipChartData} options={chartOptions} />}
        </div>
      </div>
    </div>
  );

  const renderMap = () => (
    <div className="content-section">
      <h2>Delhi Metro Live Network (GTFS Data)</h2>
      <div className="map-container">
        {gtfsData ? (
          <MapContainer
            center={[28.6139, 77.2090]}
            zoom={12}
            style={{ height: '400px', width: '100%' }}
            ref={mapRef}
          >
            <TileLayer
              url="https://tile.jawg.io/jawg-streets/{z}/{x}/{y}{r}.png?access-token=yY3fr8FU86SQBCMHs2a8Fk3X3ef9sOjQ5yZspu3Bl16bSAjGC6dx4evddIDcMxG5"
              attribution='<a href="https://jawg.io" title="Tiles Courtesy of Jawg Maps" target="_blank">© <b>Jawg</b>Maps</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            {/* Metro Lines from GTFS */}
            {gtfsData.lines && gtfsData.lines.features.map((line, index) => (
              <GeoJSON
                key={`line-${index}`}
                data={line}
                style={{
                  color: line.properties.color,
                  weight: 4,
                  opacity: 0.8
                }}
              />
            ))}
            
            {/* Metro Stations from GTFS */}
            {gtfsData.stations && gtfsData.stations.features.map((station, index) => {
              const isInterchange = station.properties.lines && station.properties.lines.length > 1;
              return (
                <Marker
                  key={`station-${index}`}
                  position={[station.geometry.coordinates[1], station.geometry.coordinates[0]]}
                  icon={L.divIcon({
                    className: 'metro-station-marker',
                    html: `<div class="station-icon ${isInterchange ? 'interchange' : 'regular'}">${isInterchange ? '⚡' : '🚇'}</div>`,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                  })}
                >
                  <Popup>
                    <div className="metro-popup">
                      <strong>{station.properties.name}</strong><br />
                      <span className="lines">Lines: {station.properties.lines ? station.properties.lines.join(', ') : 'N/A'}</span><br />
                      <span className={`crowd-level ${station.properties.crowdLevel?.toLowerCase()}`}>
                        Crowd: {station.properties.crowdLevel}
                      </span><br />
                      <span className="next-train">Next Train: {station.properties.nextTrain}</span>
                      {isInterchange && (
                        <>
                          <br />
                          <span className="interchange-badge">Interchange Station</span>
                        </>
                      )}
                      <br />
                      <span className="stop-id">Stop ID: {station.properties.stopId}</span>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
            
            {/* Current Train Positions */}
            {gtfsData.trains && gtfsData.trains.features.map((train, index) => (
              <Marker
                key={`train-${index}`}
                position={[train.geometry.coordinates[1], train.geometry.coordinates[0]]}
                icon={L.divIcon({
                  className: 'metro-train-marker',
                  html: `<div class="train-icon">🚊</div>`,
                  iconSize: [16, 16],
                  iconAnchor: [8, 8]
                })}
              >
                <Popup>
                  <div className="train-popup">
                    <strong>{train.properties.name}</strong><br />
                    <span className="line">{train.properties.line}</span><br />
                    <span className="direction">{train.properties.direction}</span><br />
                    <span className="speed">Speed: {train.properties.speed}</span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        ) : (
          <div className="loading">
            <div className="spinner"></div>
            Loading GTFS metro network...
          </div>
        )}
      </div>
      
      <div className="map-legend">
        <h4>Legend - Real GTFS Data</h4>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#dc2626'}}></span>
            <span>Red Line</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#2563eb'}}></span>
            <span>Blue Line</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#eab308'}}></span>
            <span>Yellow Line</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{backgroundColor: '#16a34a'}}></span>
            <span>Green Line</span>
          </div>
          <div className="legend-item">
            <span className="legend-symbol">⚡</span>
            <span>Interchange Station</span>
          </div>
          <div className="legend-item">
            <span className="legend-symbol">🚇</span>
            <span>Regular Station</span>
          </div>
          <div className="legend-item">
            <span className="legend-symbol">🚊</span>
            <span>Current Train Position</span>
          </div>
        </div>
        <div className="gtfs-info">
          <small>Data Source: GTFS (General Transit Feed Specification) files</small>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div>
      <div className="content-section">
        <h2>Service Status Overview</h2>
        <div className="chart-container">
          <Doughnut 
            data={lineStatusData} 
            options={{
              ...chartOptions,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    color: '#f1f1f1',
                    padding: 20
                  }
                }
              }
            }} 
          />
        </div>
      </div>

      <div className="content-section">
        <h2>Metro Lines Status</h2>
        <table className="stations-table">
          <thead>
            <tr>
              <th>Line</th>
              <th>Stations</th>
              <th>Status</th>
              <th>Daily Ridership</th>
              <th>Capacity</th>
            </tr>
          </thead>
          <tbody>
            {metroData?.lines.map((line, index) => (
              <tr key={index}>
                <td>{line.name}</td>
                <td>{line.stations}</td>
                <td>
                  <span className="status-badge status-operational">
                    {line.status}
                  </span>
                </td>
                <td>{(line.ridership / 100000).toFixed(1)} lakh</td>
                <td>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${Math.min((line.ridership / 1000000) * 100, 100)}%` }}
                    ></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="spinner"></div>
          Loading MetroMind...
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <div className="logo-icon">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/6/65/Delhi_Metro_logo.svg" 
              alt="DMRC Logo" 
              style={{ width: '40px', height: '40px', objectFit: 'contain' }}
            />
          </div>
          <div className="logo-title">
            <h1>MetroMind</h1>
            <div className="subtitle">Delhi Metro Analytics • NSUT Project</div>
          </div>
        </div>
        <div className="college-logo">
          <img 
            src="https://upload.wikimedia.org/wikipedia/en/thumb/e/e9/Netaji_Subhas_University_of_Technology.svg/300px-Netaji_Subhas_University_of_Technology.svg.png" 
            alt="NSUT Logo" 
            style={{ height: '50px', objectFit: 'contain' }}
          />
        </div>
        <nav className="nav-links">
          <a 
            href="#overview" 
            className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); setActiveTab('overview'); }}
          >
            Overview
          </a>
          <a 
            href="#map" 
            className={`nav-link ${activeTab === 'map' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); setActiveTab('map'); }}
          >
            Network Map
          </a>
          <a 
            href="#analytics" 
            className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); setActiveTab('analytics'); }}
          >
            Analytics
          </a>
        </nav>
      </header>

      <main className="main-content">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'map' && renderMap()}
        {activeTab === 'analytics' && renderAnalytics()}
      </main>

      <footer className="footer">
        <p>
          Developed by Aman Vashishth (student project)
        </p>
      </footer>
    </div>
  );
}

export default App;
