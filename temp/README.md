# MetroMind - Delhi Metro Analysis Webapp

A comprehensive web application for analyzing Delhi Metro operations, including real-time train tracking, historical crowd analysis, and crowd density monitoring.

## Features

- 🚊 Real-time train tracking using OTD API
- 📈 Historical ridership analysis (5-year trends)
- 👥 Crowd density monitoring (station and coach level)
- 🗺️ Interactive metro map with Leaflet.js
- 📊 Data visualizations with Chart.js
- 🔔 User alerts and notifications
- 📱 Responsive design for all devices

## Tech Stack

- **Frontend**: React.js, Chart.js, Leaflet.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB/Firebase
- **Real-time**: Socket.io
- **Deployment**: Vercel

## Data Sources

- Delhi Open Transit Data (OTD) API
- Data.gov.in historical ridership data
- OpenCity.in Delhi Economic Survey data
- Kaggle Delhi Metro Stations dataset
- Crowdsourced density reports

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git

### Installation

1. Clone the repository:

```bash
git clone https://github.com/avashx/metromind.git
cd metromind
```

2. Install all dependencies:

```bash
npm run install-all
```

3. Set up environment variables:

```bash
# Create .env files in both server and client directories
cp server/.env.example server/.env
cp client/.env.example client/.env
```

4. Update the environment variables with your API keys

5. Start the development server:

```bash
npm run dev
```

The app will be available at:

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Environment Variables

### Server (.env)

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
OTD_API_KEY=6bMo40QmEJjGe7dzcM5Cdy9N5nMRW3hm
NODE_ENV=development
```

### Client (.env)

```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_MAPBOX_TOKEN=your_mapbox_token (optional)
```

## Deployment

Deploy to Vercel:

```bash
npm run deploy
```

## Project Structure

```
metromind/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   ├── styles/         # CSS styles
│   │   └── data/           # Mock data
│   └── package.json
├── server/                 # Node.js backend
│   ├── controllers/        # Route controllers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── utils/             # Utility functions
│   ├── data/              # CSV data files
│   └── package.json
├── docs/                  # Documentation
└── README.md
```

## API Endpoints

- `GET /api/stations` - Get all metro stations
- `GET /api/routes` - Get all metro routes
- `GET /api/realtime` - Get real-time train data
- `GET /api/crowd-density` - Get crowd density data
- `POST /api/crowd-report` - Submit crowd density report
- `GET /api/historical-ridership` - Get historical ridership data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Disclaimer

This application uses estimated and mock data for crowd density where real-time data is not available. All data sources are properly attributed and limitations are clearly noted in the UI.
