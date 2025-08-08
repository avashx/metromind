# MetroMind Testing Guide

This guide covers how to test MetroMind locally, including manual testing procedures and automated testing setup.

## Quick Testing Checklist

### ✅ Basic Functionality Test (5 minutes)

1. **Start the application**:

   ```bash
   npm run dev
   ```

   - ✓ Frontend loads at http://localhost:3000
   - ✓ Backend responds at http://localhost:5000/api/health

2. **Dashboard Test**:

   - ✓ Dashboard loads with quick stats
   - ✓ Real-time map displays Delhi Metro stations
   - ✓ Navigation menu works

3. **Real-time Tracking**:

   - ✓ Map loads with train positions (mock data)
   - ✓ Station search works
   - ✓ Line filter functionality

4. **Crowd Analysis**:

   - ✓ Crowd density chart displays
   - ✓ Station selection updates data
   - ✓ Coach-level view works
   - ✓ Report form submits successfully

5. **Historical Analysis**:
   - ✓ Trends chart loads
   - ✓ View toggle (Yearly/Seasonal) works
   - ✓ Key insights display correctly

## Detailed Testing Procedures

### 1. Frontend Testing

#### Dashboard Components

```bash
# Test dashboard loading
1. Navigate to http://localhost:3000
2. Verify all quick stats display:
   - Active trains count
   - Total stations count
   - Current crowd level
   - System status

3. Check real-time map:
   - Map loads without errors
   - Station markers are visible
   - Click on stations shows info popup

4. Test navigation:
   - Click "Real-time Tracking" → Should navigate to /realtime
   - Click "Crowd Analysis" → Should navigate to /crowd
   - Click "Historical Data" → Should navigate to /historical
   - Click "Report Crowd" → Should navigate to /report
```

#### Real-time Tracking Page

```bash
# Test real-time features
1. Navigate to /realtime
2. Map functionality:
   - Map loads Delhi Metro network
   - Train positions are marked (animated)
   - Station markers are clickable

3. Search functionality:
   - Type station name in search box
   - Autocomplete suggestions appear
   - Selecting station zooms to location

4. Line filtering:
   - Click line buttons (Red, Blue, etc.)
   - Map filters to show only selected line
   - Train positions update accordingly

5. Real-time updates:
   - Watch for position updates (every 10 seconds)
   - Check console for Socket.io connections
   - Verify data refresh without page reload
```

#### Crowd Analysis Page

```bash
# Test crowd monitoring
1. Navigate to /crowd
2. Station selection:
   - Dropdown loads all stations
   - Selecting station updates all charts
   - Coach view updates accordingly

3. Chart functionality:
   - Hourly trend chart displays
   - Time range selector works
   - Data points are accurate

4. Report form:
   - All form fields work
   - Submit button sends data
   - Success message appears
   - Form resets after submission

5. Coach-level view:
   - Toggle between overall/coach view
   - Coach indicators show crowd levels
   - Click on coach shows details
```

#### Historical Analysis Page

```bash
# Test historical data
1. Navigate to /historical
2. Chart views:
   - Yearly trends chart loads
   - Toggle to seasonal patterns works
   - Data points are realistic

3. Key insights:
   - Statistics cards display properly
   - Insights text is accurate
   - Export button is functional

4. Data sources:
   - Footer shows data attribution
   - Methodology is clearly explained
   - Limitations are acknowledged
```

### 2. Backend Testing

#### API Endpoints Test

```bash
# Test all API endpoints manually

# Health check
curl http://localhost:5000/api/health
# Expected: {"status": "OK", "timestamp": "..."}

# Stations endpoint
curl http://localhost:5000/api/stations
# Expected: Array of station objects with coordinates

# Routes endpoint
curl http://localhost:5000/api/routes
# Expected: Array of metro lines with stations

# Real-time trains
curl http://localhost:5000/api/realtime/trains
# Expected: Array of train positions

# Crowd data
curl http://localhost:5000/api/crowd/density
# Expected: Object with crowd density data

# Historical data
curl http://localhost:5000/api/historical/ridership
# Expected: Array of historical ridership data

# Submit crowd report
curl -X POST http://localhost:5000/api/crowd/report \
  -H "Content-Type: application/json" \
  -d '{"stationId": "test", "crowdLevel": 3, "timestamp": "2023-01-01T12:00:00Z"}'
# Expected: {"success": true, "message": "Report submitted successfully"}
```

#### Socket.io Testing

```bash
# Test WebSocket connections
1. Open browser developer tools
2. Navigate to any page
3. Check Console for Socket.io logs:
   - "Connected to Socket.io server"
   - Periodic data updates
   - No connection errors

# Test real-time updates
1. Open multiple browser tabs
2. Submit crowd report in one tab
3. Verify updates appear in other tabs
4. Check for consistent data across tabs
```

### 3. Error Handling Testing

#### Network Error Simulation

```bash
# Test offline behavior
1. Stop the backend server
2. Refresh frontend
3. Verify error messages appear:
   - "Unable to connect to server"
   - Graceful fallback to cached data
   - Retry mechanism works

# Test API error handling
1. Modify API endpoints to return errors
2. Verify frontend shows appropriate messages
3. Check that app doesn't crash
```

#### Data Validation Testing

```bash
# Test form validation
1. Submit empty crowd report form
2. Verify validation messages appear
3. Test with invalid data types
4. Ensure XSS protection works

# Test API input validation
curl -X POST http://localhost:5000/api/crowd/report \
  -H "Content-Type: application/json" \
  -d '{"invalid": "data"}'
# Expected: 400 error with validation message
```

### 4. Performance Testing

#### Load Time Testing

```bash
# Measure page load times
1. Open Chrome DevTools → Performance tab
2. Record loading of each page
3. Check for:
   - Initial content paint < 2 seconds
   - Largest contentful paint < 3 seconds
   - No blocking resources

# Bundle size analysis
cd client
npm run build
npm run analyze
# Check bundle sizes are reasonable
```

#### API Performance Testing

```bash
# Test API response times
curl -w "@curl-format.txt" -s -o /dev/null http://localhost:5000/api/stations

# Create curl-format.txt:
echo "time_namelookup: %{time_namelookup}\n" > curl-format.txt
echo "time_connect: %{time_connect}\n" >> curl-format.txt
echo "time_total: %{time_total}\n" >> curl-format.txt

# All API calls should respond < 500ms
```

### 5. Mobile Testing

#### Responsive Design Testing

```bash
# Test different screen sizes
1. Open Chrome DevTools
2. Toggle device toolbar
3. Test on various devices:
   - iPhone 12 (375x812)
   - iPad (768x1024)
   - Desktop (1920x1080)

# Check for:
- Navigation menu adapts to mobile
- Charts are readable on small screens
- Touch interactions work properly
- Text is legible without zooming
```

#### Touch Interface Testing

```bash
# Test touch interactions
1. Use device emulation in browser
2. Test all interactive elements:
   - Map zooming/panning
   - Form inputs
   - Button taps
   - Chart interactions

# Verify:
- No hover-dependent features
- Touch targets are >= 44px
- Gestures work smoothly
```

### 6. Browser Compatibility Testing

#### Cross-browser Testing

```bash
# Test in multiple browsers:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

# Check for:
- Consistent rendering
- All features work
- No console errors
- Performance is similar
```

### 7. Accessibility Testing

#### Basic Accessibility Checks

```bash
# Use browser accessibility tools
1. Install axe DevTools extension
2. Run accessibility scan on each page
3. Fix any issues found

# Manual checks:
- Tab navigation works
- Screen reader compatibility
- Color contrast is sufficient
- Alt text for images
- Proper heading hierarchy
```

### 8. Automated Testing Setup

#### Frontend Unit Tests

```bash
# Install testing dependencies
cd client
npm install --save-dev @testing-library/react @testing-library/jest-dom

# Create test file: src/components/__tests__/Dashboard.test.js
import { render, screen } from '@testing-library/react';
import Dashboard from '../Dashboard';

test('renders dashboard with stats', () => {
  render(<Dashboard />);
  expect(screen.getByText(/active trains/i)).toBeInTheDocument();
});

# Run tests
npm test
```

#### Backend API Tests

```bash
# Install testing dependencies
cd server
npm install --save-dev jest supertest

# Create test file: tests/api.test.js
const request = require('supertest');
const app = require('../index');

describe('API Endpoints', () => {
  test('GET /api/health', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
  });
});

# Run tests
npm test
```

#### Integration Tests

```bash
# Install Cypress for E2E testing
npm install --save-dev cypress

# Create test: cypress/integration/app.spec.js
describe('MetroMind App', () => {
  it('loads dashboard successfully', () => {
    cy.visit('http://localhost:3000');
    cy.contains('Delhi Metro Analytics');
    cy.get('[data-testid="stats-card"]').should('have.length', 4);
  });

  it('navigates to real-time tracking', () => {
    cy.visit('http://localhost:3000');
    cy.contains('Real-time Tracking').click();
    cy.url().should('include', '/realtime');
  });
});

# Run E2E tests
npx cypress open
```

## Testing Data Sources

### Mock Data Validation

```bash
# Verify mock data is realistic
1. Check station coordinates are within Delhi bounds
2. Verify crowd levels are within reasonable ranges
3. Ensure historical data follows realistic trends
4. Check that real-time updates are smooth

# Test data consistency
1. Compare data across different API endpoints
2. Verify relationships between entities
3. Check for data integrity constraints
```

### API Integration Testing

```bash
# Test with real Delhi OTD API (if available)
1. Add valid API key to server/.env
2. Enable real API in client/.env:
   REACT_APP_ENABLE_REAL_API=true
3. Test all endpoints return valid data
4. Monitor API rate limits
5. Handle API errors gracefully
```

## Debugging Common Issues

### Frontend Issues

```bash
# React component not updating
- Check React DevTools for state changes
- Verify useEffect dependencies
- Check for console errors

# API calls failing
- Check Network tab in DevTools
- Verify API URLs are correct
- Check CORS configuration

# Performance issues
- Use React Profiler
- Check for unnecessary re-renders
- Optimize bundle size
```

### Backend Issues

```bash
# API returning errors
- Check server logs
- Verify environment variables
- Test endpoints with Postman/curl

# Socket.io connection issues
- Check CORS settings
- Verify WebSocket support
- Test with Socket.io client tools

# Database connection issues
- Verify connection string
- Check network connectivity
- Monitor connection pool
```

## Testing Checklist Template

Use this checklist for comprehensive testing:

```
□ Application starts without errors
□ All pages load successfully
□ Navigation works correctly
□ Real-time map displays stations
□ Train positions update automatically
□ Station search functionality works
□ Crowd density charts display data
□ Report form submits successfully
□ Historical trends load correctly
□ Mobile responsive design works
□ Cross-browser compatibility verified
□ Accessibility standards met
□ API endpoints respond correctly
□ Socket.io connections stable
□ Error handling works properly
□ Performance meets requirements
□ Security measures in place
□ Data sources properly attributed
```

## Continuous Testing

### GitHub Actions Setup

```yaml
# .github/workflows/test.yml
name: Test Suite
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: "18"
      - run: npm install
      - run: npm run test:client
      - run: npm run test:server
      - run: npm run test:e2e
```

This comprehensive testing guide ensures MetroMind works reliably across different environments and use cases.
