# MetroMind - GTFS-Powered Delhi Metro Analytics

## 🚇 Project Overview

A streamlined Delhi Metro analytics web application powered by real GTFS (General Transit Feed Specification) data, featuring professional mapping and modern UI design for student projects.

## ✅ Current Features

### 📊 Analytics Dashboard

- **All 10 Delhi Metro Lines** displayed in ridership charts
- **Real GTFS Data Integration** from official transit feeds
- **Interactive Charts** using Chart.js and React Chart.js 2
- **Live Statistics** with proper data formatting (Lakh format)

### 🗺️ Interactive Map

- **Jawg Maps Integration** for professional tile rendering
- **GTFS-Powered Stations** with real coordinates
- **Metro-Specific Styling** with custom icons and animations
- **Interchange Detection** based on multi-line stations
- **Train Position Simulation** with animated markers

### 🎨 Modern UI/UX

- **Glassmorphism Design** with backdrop blur effects
- **NSUT College Branding** with official logo integration
- **Be Vietnam Pro Font** for professional typography
- **Responsive Layout** with mobile-friendly design
- **Animated Elements** for enhanced user experience

## 📁 Clean Project Structure

```
client/src/
├── App.js          # Main application with all components
├── gtfsParser.js   # GTFS data parser utility
├── index.css       # Complete styling with metro themes
└── index.js        # React app entry point
```

## 🧹 Cleanup Completed

- ✅ Removed unused dependencies (Tailwind, testing libraries, etc.)
- ✅ Moved legacy components to `/temp` folder
- ✅ Streamlined package.json to essential dependencies only
- ✅ Consolidated all functionality into single App.js file
- ✅ Removed redundant configuration files

## 📦 Essential Dependencies

- `react` & `react-dom` - Core React framework
- `leaflet` & `react-leaflet` - Interactive mapping
- `chart.js` & `react-chartjs-2` - Data visualization
- `papaparse` - CSV/GTFS file parsing
- `axios` - HTTP requests for data fetching

## 🚀 Running the Project

```bash
cd client
npm install
npm start
```

Access at: http://localhost:3000

## 📈 Delhi Metro Lines Covered

1. Red Line (29 stations)
2. Blue Line (50 stations)
3. Yellow Line (37 stations)
4. Green Line (21 stations)
5. Violet Line (35 stations)
6. Pink Line (38 stations)
7. Magenta Line (25 stations)
8. Grey Line (12 stations)
9. Airport Express (6 stations)
10. Aqua Line (21 stations)

## 🎯 Educational Value

Perfect for computer science students studying:

- React.js development
- Data visualization techniques
- GTFS transit data standards
- Interactive mapping systems
- Modern web application architecture

---

**Status**: ✅ Production Ready | 📊 GTFS Integrated | 🗺️ Jawg Maps | 🎨 Modern UI
