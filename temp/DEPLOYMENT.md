# MetroMind Deployment Guide

This guide covers how to deploy MetroMind to various platforms and run it locally for development and testing.

## Local Development Setup

### Prerequisites

- Node.js 18+ and npm
- Git
- Code editor (VS Code recommended)

### Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd metromind

# Install dependencies
npm install
cd server && npm install && cd ../client && npm install && cd ..

# Set up environment variables
cp server/.env.example server/.env
cp client/.env.example client/.env

# Edit server/.env with your API keys
# DELHI_OTD_API_KEY=your_delhi_otd_api_key_here

# Start development servers
npm run dev
```

The app will be available at:

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Environment Variables

### Server (.env)

```env
# Required
PORT=5000
NODE_ENV=development

# Delhi OTD API
DELHI_OTD_API_KEY=your_api_key_here
DELHI_OTD_BASE_URL=https://otd.delhi.gov.in/api

# Database (Optional - using in-memory for now)
# MONGODB_URI=mongodb://localhost:27017/metromind
# FIREBASE_CONFIG={}

# Security
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

### Client (.env)

```env
# API Configuration
REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000

# Features
REACT_APP_ENABLE_MOCK_DATA=true
REACT_APP_ENABLE_REAL_API=false

# Analytics (Optional)
# REACT_APP_GA_TRACKING_ID=
```

## Production Deployment

### Option 1: Vercel (Recommended)

Vercel provides easy deployment for both frontend and backend.

#### Frontend Deployment

1. Connect your GitHub repository to Vercel
2. Set build settings:

   ```
   Framework Preset: Create React App
   Build Command: cd client && npm run build
   Output Directory: client/build
   Install Command: npm install && cd client && npm install
   ```

3. Environment variables in Vercel dashboard:
   ```
   REACT_APP_API_BASE_URL=https://your-api.vercel.app/api
   REACT_APP_SOCKET_URL=https://your-api.vercel.app
   REACT_APP_ENABLE_MOCK_DATA=true
   ```

#### Backend Deployment

1. Create a separate Vercel project for the API
2. Set build settings:

   ```
   Framework Preset: Other
   Build Command: cd server && npm install
   Output Directory: server
   Install Command: npm install && cd server && npm install
   ```

3. Create `vercel.json` in the server directory:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "index.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "/index.js"
       }
     ]
   }
   ```

### Option 2: Netlify + Heroku

#### Frontend on Netlify

1. Connect GitHub repository
2. Build settings:

   ```
   Base directory: client
   Build command: npm run build
   Publish directory: client/build
   ```

3. Environment variables:
   ```
   REACT_APP_API_BASE_URL=https://your-app.herokuapp.com/api
   ```

#### Backend on Heroku

1. Create Heroku app
2. Add Procfile in server directory:

   ```
   web: node index.js
   ```

3. Set environment variables in Heroku dashboard
4. Deploy from GitHub

### Option 3: Docker Deployment

#### Dockerfile (Root directory)

```dockerfile
# Multi-stage build
FROM node:18-alpine AS builder

# Build client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci --only=production
COPY client/ ./
RUN npm run build

# Build server
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ ./

# Production image
FROM node:18-alpine
WORKDIR /app

# Copy built client
COPY --from=builder /app/client/build ./public

# Copy server
COPY --from=builder /app/server ./

# Install production dependencies
RUN npm ci --only=production

EXPOSE 5000

# Serve client from server
ENV NODE_ENV=production
CMD ["node", "index.js"]
```

#### docker-compose.yml

```yaml
version: "3.8"
services:
  metromind:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DELHI_OTD_API_KEY=${DELHI_OTD_API_KEY}
      - CORS_ORIGIN=*
    restart: unless-stopped

  # Optional: Add MongoDB
  # mongodb:
  #   image: mongo:5
  #   volumes:
  #     - mongodb_data:/data/db
  #   environment:
  #     - MONGO_INITDB_ROOT_USERNAME=admin
  #     - MONGO_INITDB_ROOT_PASSWORD=password
# volumes:
#   mongodb_data:
```

## API Configuration

### Obtaining Delhi OTD API Key

1. Visit: https://otd.delhi.gov.in/
2. Register for developer access
3. Apply for API key with metro data access
4. Add the key to your environment variables

**Note**: This project works with mock data if no API key is provided.

## Database Setup (Optional)

### MongoDB Atlas (Cloud)

1. Create free cluster at https://atlas.mongodb.com
2. Get connection string
3. Add to server/.env: `MONGODB_URI=mongodb+srv://...`

### Local MongoDB

```bash
# Install MongoDB locally
brew install mongodb/brew/mongodb-community  # macOS
# or follow official docs for your OS

# Start MongoDB
brew services start mongodb/brew/mongodb-community

# Update .env
MONGODB_URI=mongodb://localhost:27017/metromind
```

### Firebase (Alternative)

1. Create project at https://console.firebase.google.com
2. Enable Firestore Database
3. Download service account key
4. Add configuration to server/.env

## Performance Optimization

### Production Build Optimizations

```bash
# Client optimization
cd client
npm run build
npm run analyze  # Bundle analysis

# Enable gzip compression in server
# Add compression middleware in server/index.js
```

### CDN Configuration

For static assets, consider using a CDN:

- Cloudflare (free tier available)
- AWS CloudFront
- Vercel's built-in CDN

## Monitoring & Analytics

### Error Tracking

Add Sentry for error monitoring:

```bash
npm install @sentry/react @sentry/node
```

### Performance Monitoring

- Google Analytics (client-side)
- Application monitoring (server-side)
- Uptime monitoring (Pingdom, UptimeRobot)

## Security Considerations

### Production Security Checklist

- [ ] API keys in environment variables (never in code)
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] HTTPS enforced
- [ ] Input validation on all endpoints
- [ ] Security headers configured
- [ ] Dependencies regularly updated

### Helmet.js Configuration

```javascript
// Add to server/index.js
const helmet = require("helmet");
app.use(
  helmet({
    contentSecurityPolicy: false, // Configure based on your needs
  })
);
```

## Scaling Considerations

### Horizontal Scaling

- Use load balancer (nginx, AWS ALB)
- Implement database clustering
- Consider microservices architecture

### Caching Strategy

- Redis for session storage
- CDN for static assets
- API response caching

## Troubleshooting

### Common Issues

#### Build Errors

```bash
# Clear cache
npm run clean
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version  # Should be 18+
```

#### API Connection Issues

```bash
# Test API endpoint
curl http://localhost:5000/api/health

# Check environment variables
echo $REACT_APP_API_BASE_URL
```

#### Socket.io Connection Issues

- Check CORS configuration
- Verify WebSocket support
- Test with different transport methods

### Performance Issues

- Use React DevTools Profiler
- Monitor API response times
- Check database query performance
- Analyze bundle size

## Maintenance

### Regular Tasks

- Update dependencies monthly
- Monitor API usage and limits
- Review error logs weekly
- Backup data regularly
- Update documentation

### Automated Tasks

Set up GitHub Actions for:

- Dependency updates (Dependabot)
- Security scanning
- Automated testing
- Deployment on merge

## Support & Community

### Getting Help

- Check GitHub Issues
- Review documentation
- Test with mock data first
- Check API status pages

### Contributing

- Fork the repository
- Create feature branch
- Add tests for new features
- Submit pull request

## License & Legal

### Data Usage

- Comply with Delhi OTD API terms
- Respect data.gov.in usage policies
- Ensure user privacy compliance
- Add proper attribution

### Open Source

This project is open source under MIT license. See LICENSE file for details.
