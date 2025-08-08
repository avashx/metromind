const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parse');

// Mock historical ridership data based on actual Delhi Metro trends
const mockHistoricalData = {
  2018: {
    totalRidership: 1200000000, // 1.2 billion
    averageDaily: 3287671,
    monthlyData: [
      { month: 1, ridership: 95000000, dailyAverage: 3064516 },
      { month: 2, ridership: 88000000, dailyAverage: 3142857 },
      { month: 3, ridership: 105000000, dailyAverage: 3387096 },
      { month: 4, ridership: 98000000, dailyAverage: 3266666 },
      { month: 5, ridership: 108000000, dailyAverage: 3483870 },
      { month: 6, ridership: 102000000, dailyAverage: 3400000 },
      { month: 7, ridership: 110000000, dailyAverage: 3548387 },
      { month: 8, ridership: 106000000, dailyAverage: 3419354 },
      { month: 9, ridership: 103000000, dailyAverage: 3433333 },
      { month: 10, ridership: 109000000, dailyAverage: 3516129 },
      { month: 11, ridership: 104000000, dailyAverage: 3466666 },
      { month: 12, ridership: 112000000, dailyAverage: 3612903 }
    ]
  },
  2019: {
    totalRidership: 1350000000, // 1.35 billion (12.5% growth)
    averageDaily: 3698630,
    monthlyData: [
      { month: 1, ridership: 108000000, dailyAverage: 3483870 },
      { month: 2, ridership: 99000000, dailyAverage: 3535714 },
      { month: 3, ridership: 118000000, dailyAverage: 3806451 },
      { month: 4, ridership: 110000000, dailyAverage: 3666666 },
      { month: 5, ridership: 121000000, dailyAverage: 3903225 },
      { month: 6, ridership: 115000000, dailyAverage: 3833333 },
      { month: 7, ridership: 124000000, dailyAverage: 4000000 },
      { month: 8, ridership: 119000000, dailyAverage: 3838709 },
      { month: 9, ridership: 116000000, dailyAverage: 3866666 },
      { month: 10, ridership: 122000000, dailyAverage: 3935483 },
      { month: 11, ridership: 117000000, dailyAverage: 3900000 },
      { month: 12, ridership: 126000000, dailyAverage: 4064516 }
    ]
  },
  2020: {
    totalRidership: 450000000, // 450 million (66% drop due to COVID-19)
    averageDaily: 1232876,
    monthlyData: [
      { month: 1, ridership: 125000000, dailyAverage: 4032258 },
      { month: 2, ridership: 118000000, dailyAverage: 4071428 },
      { month: 3, ridership: 45000000, dailyAverage: 1451612 }, // Lockdown starts
      { month: 4, ridership: 0, dailyAverage: 0 }, // Complete lockdown
      { month: 5, ridership: 0, dailyAverage: 0 }, // Complete lockdown
      { month: 6, ridership: 5000000, dailyAverage: 166666 }, // Gradual reopening
      { month: 7, ridership: 18000000, dailyAverage: 580645 },
      { month: 8, ridership: 25000000, dailyAverage: 806451 },
      { month: 9, ridership: 32000000, dailyAverage: 1066666 },
      { month: 10, ridership: 42000000, dailyAverage: 1354838 },
      { month: 11, ridership: 38000000, dailyAverage: 1266666 },
      { month: 12, ridership: 47000000, dailyAverage: 1516129 }
    ]
  },
  2021: {
    totalRidership: 680000000, // 680 million (51% increase from 2020)
    averageDaily: 1863013,
    monthlyData: [
      { month: 1, ridership: 52000000, dailyAverage: 1677419 },
      { month: 2, ridership: 58000000, dailyAverage: 2071428 },
      { month: 3, ridership: 65000000, dailyAverage: 2096774 },
      { month: 4, ridership: 35000000, dailyAverage: 1166666 }, // Second wave
      { month: 5, ridership: 28000000, dailyAverage: 903225 }, // Second wave peak
      { month: 6, ridership: 38000000, dailyAverage: 1266666 },
      { month: 7, ridership: 55000000, dailyAverage: 1774193 },
      { month: 8, ridership: 62000000, dailyAverage: 2000000 },
      { month: 9, ridership: 68000000, dailyAverage: 2266666 },
      { month: 10, ridership: 75000000, dailyAverage: 2419354 },
      { month: 11, ridership: 72000000, dailyAverage: 2400000 },
      { month: 12, ridership: 78000000, dailyAverage: 2516129 }
    ]
  },
  2022: {
    totalRidership: 950000000, // 950 million (40% increase - recovery)
    averageDaily: 2602739,
    monthlyData: [
      { month: 1, ridership: 75000000, dailyAverage: 2419354 },
      { month: 2, ridership: 78000000, dailyAverage: 2785714 },
      { month: 3, ridership: 85000000, dailyAverage: 2741935 },
      { month: 4, ridership: 82000000, dailyAverage: 2733333 },
      { month: 5, ridership: 88000000, dailyAverage: 2838709 },
      { month: 6, ridership: 85000000, dailyAverage: 2833333 },
      { month: 7, ridership: 92000000, dailyAverage: 2967741 },
      { month: 8, ridership: 89000000, dailyAverage: 2870967 },
      { month: 9, ridership: 86000000, dailyAverage: 2866666 },
      { month: 10, ridership: 94000000, dailyAverage: 3032258 },
      { month: 11, ridership: 91000000, dailyAverage: 3033333 },
      { month: 12, ridership: 97000000, dailyAverage: 3129032 }
    ]
  },
  2023: {
    totalRidership: 1100000000, // 1.1 billion (16% increase)
    averageDaily: 3013698,
    monthlyData: [
      { month: 1, ridership: 88000000, dailyAverage: 2838709 },
      { month: 2, ridership: 85000000, dailyAverage: 3035714 },
      { month: 3, ridership: 95000000, dailyAverage: 3064516 },
      { month: 4, ridership: 92000000, dailyAverage: 3066666 },
      { month: 5, ridership: 98000000, dailyAverage: 3161290 },
      { month: 6, ridership: 95000000, dailyAverage: 3166666 },
      { month: 7, ridership: 102000000, dailyAverage: 3290322 },
      { month: 8, ridership: 99000000, dailyAverage: 3193548 },
      { month: 9, ridership: 96000000, dailyAverage: 3200000 },
      { month: 10, ridership: 105000000, dailyAverage: 3387096 },
      { month: 11, ridership: 102000000, dailyAverage: 3400000 },
      { month: 12, ridership: 108000000, dailyAverage: 3483870 }
    ]
  }
};

const getHistoricalRidershipData = async ({ startYear = 2018, endYear = 2023, station = null }) => {
  const years = [];
  
  for (let year = startYear; year <= endYear; year++) {
    if (mockHistoricalData[year]) {
      let yearData = { ...mockHistoricalData[year], year };
      
      // If station filter is provided, adjust data (mock implementation)
      if (station) {
        // Simulate station-specific data as percentage of total
        const stationMultiplier = getStationMultiplier(station);
        yearData.totalRidership = Math.floor(yearData.totalRidership * stationMultiplier);
        yearData.averageDaily = Math.floor(yearData.averageDaily * stationMultiplier);
        yearData.monthlyData = yearData.monthlyData.map(month => ({
          ...month,
          ridership: Math.floor(month.ridership * stationMultiplier),
          dailyAverage: Math.floor(month.dailyAverage * stationMultiplier)
        }));
      }
      
      years.push(yearData);
    }
  }
  
  return {
    years,
    summary: {
      totalPeriodRidership: years.reduce((sum, year) => sum + year.totalRidership, 0),
      averageAnnualGrowth: calculateAverageGrowth(years),
      covidImpact: {
        preCovidAverage: mockHistoricalData[2019]?.averageDaily || 0,
        covidLow: mockHistoricalData[2020]?.averageDaily || 0,
        recoveryLevel: mockHistoricalData[2023]?.averageDaily || 0
      }
    }
  };
};

const getRidershipTrendsData = async () => {
  const allYears = Object.keys(mockHistoricalData).map(year => ({
    year: parseInt(year),
    ...mockHistoricalData[year]
  }));
  
  // Calculate trends
  const trends = {
    overallTrend: calculateOverallTrend(allYears),
    seasonalPatterns: calculateSeasonalPatterns(allYears),
    covidImpactAnalysis: analyzeCovidImpact(allYears),
    recoveryAnalysis: analyzeRecovery(allYears),
    peakMonths: identifyPeakMonths(allYears),
    lowMonths: identifyLowMonths(allYears)
  };
  
  return {
    data: allYears,
    trends,
    insights: generateInsights(allYears, trends)
  };
};

const getRidershipByYearData = async (year) => {
  if (!mockHistoricalData[year]) {
    return null;
  }
  
  return {
    year,
    ...mockHistoricalData[year],
    quarterlyBreakdown: calculateQuarterlyData(mockHistoricalData[year].monthlyData),
    peakMonth: findPeakMonth(mockHistoricalData[year].monthlyData),
    lowMonth: findLowMonth(mockHistoricalData[year].monthlyData)
  };
};

const getRidershipByMonthData = async (year, month) => {
  if (!mockHistoricalData[year]) {
    return null;
  }
  
  const monthData = mockHistoricalData[year].monthlyData.find(m => m.month === month);
  if (!monthData) {
    return null;
  }
  
  return {
    year,
    month,
    ...monthData,
    weeklyEstimate: Math.floor(monthData.ridership / 4.33), // Average weeks per month
    weekdayAverage: Math.floor(monthData.dailyAverage * 1.2), // Weekdays are typically 20% higher
    weekendAverage: Math.floor(monthData.dailyAverage * 0.7), // Weekends are typically 30% lower
    monthName: getMonthName(month)
  };
};

// Helper functions
const getStationMultiplier = (station) => {
  // Mock multipliers based on station importance
  const multipliers = {
    'RAJIV_CHOWK': 0.08, // 8% of total traffic
    'NEW_DELHI': 0.06,
    'KASHMERE_GATE': 0.05,
    'CHANDNI_CHOWK': 0.04,
    'CONNAUGHT_PLACE': 0.045,
    'HAUZ_KHAS': 0.035,
    'INDIRA_GANDHI_INTL_AIRPORT': 0.03
  };
  
  return multipliers[station] || 0.01; // Default 1% for other stations
};

const calculateAverageGrowth = (years) => {
  if (years.length < 2) return 0;
  
  const growthRates = [];
  for (let i = 1; i < years.length; i++) {
    const growth = ((years[i].totalRidership - years[i-1].totalRidership) / years[i-1].totalRidership) * 100;
    growthRates.push(growth);
  }
  
  return growthRates.reduce((sum, rate) => sum + rate, 0) / growthRates.length;
};

const calculateOverallTrend = (years) => {
  const growthByYear = years.slice(1).map((year, index) => ({
    year: year.year,
    growth: ((year.totalRidership - years[index].totalRidership) / years[index].totalRidership) * 100
  }));
  
  return growthByYear;
};

const calculateSeasonalPatterns = (years) => {
  const monthlyAverages = {};
  
  // Calculate average for each month across all years
  for (let month = 1; month <= 12; month++) {
    const monthData = years.flatMap(year => 
      year.monthlyData.filter(m => m.month === month)
    );
    
    if (monthData.length > 0) {
      monthlyAverages[month] = {
        month,
        averageRidership: monthData.reduce((sum, m) => sum + m.ridership, 0) / monthData.length,
        averageDaily: monthData.reduce((sum, m) => sum + m.dailyAverage, 0) / monthData.length
      };
    }
  }
  
  return monthlyAverages;
};

const analyzeCovidImpact = (years) => {
  const preCovid = years.filter(y => y.year < 2020);
  const covid = years.filter(y => y.year >= 2020 && y.year <= 2021);
  const postCovid = years.filter(y => y.year > 2021);
  
  return {
    preCovidAverage: preCovid.reduce((sum, y) => sum + y.averageDaily, 0) / preCovid.length,
    covidLow: Math.min(...covid.map(y => y.averageDaily)),
    recoveryRate: postCovid.length > 0 ? 
      ((postCovid[postCovid.length - 1].averageDaily - covid[covid.length - 1].averageDaily) / covid[covid.length - 1].averageDaily) * 100 : 0
  };
};

const analyzeRecovery = (years) => {
  const covidLow = years.find(y => y.year === 2020);
  const latest = years[years.length - 1];
  
  if (!covidLow || !latest) return null;
  
  return {
    recoveryPercentage: ((latest.averageDaily - covidLow.averageDaily) / covidLow.averageDaily) * 100,
    monthsToRecover: (latest.year - covidLow.year) * 12,
    isFullyRecovered: latest.averageDaily > (years.find(y => y.year === 2019)?.averageDaily || 0)
  };
};

const identifyPeakMonths = (years) => {
  const allMonths = years.flatMap(year => 
    year.monthlyData.map(month => ({ ...month, year: year.year }))
  );
  
  return allMonths
    .sort((a, b) => b.dailyAverage - a.dailyAverage)
    .slice(0, 5);
};

const identifyLowMonths = (years) => {
  const allMonths = years.flatMap(year => 
    year.monthlyData.map(month => ({ ...month, year: year.year }))
  );
  
  return allMonths
    .filter(month => month.dailyAverage > 0) // Exclude complete lockdown months
    .sort((a, b) => a.dailyAverage - b.dailyAverage)
    .slice(0, 5);
};

const calculateQuarterlyData = (monthlyData) => {
  const quarters = {
    Q1: monthlyData.filter(m => m.month >= 1 && m.month <= 3),
    Q2: monthlyData.filter(m => m.month >= 4 && m.month <= 6),
    Q3: monthlyData.filter(m => m.month >= 7 && m.month <= 9),
    Q4: monthlyData.filter(m => m.month >= 10 && m.month <= 12)
  };
  
  return Object.keys(quarters).map(quarter => ({
    quarter,
    totalRidership: quarters[quarter].reduce((sum, m) => sum + m.ridership, 0),
    averageDaily: quarters[quarter].reduce((sum, m) => sum + m.dailyAverage, 0) / quarters[quarter].length
  }));
};

const findPeakMonth = (monthlyData) => {
  return monthlyData.reduce((peak, month) => 
    month.dailyAverage > peak.dailyAverage ? month : peak
  );
};

const findLowMonth = (monthlyData) => {
  return monthlyData
    .filter(m => m.dailyAverage > 0) // Exclude zero values
    .reduce((low, month) => 
      month.dailyAverage < low.dailyAverage ? month : low
    );
};

const generateInsights = (years, trends) => {
  const insights = [];
  
  // Growth insight
  const latestGrowth = trends.overallTrend[trends.overallTrend.length - 1];
  if (latestGrowth?.growth > 10) {
    insights.push({
      type: 'growth',
      message: `Strong recovery with ${latestGrowth.growth.toFixed(1)}% growth in ${latestGrowth.year}`
    });
  }
  
  // Seasonal insight
  const peakMonth = Math.max(...Object.values(trends.seasonalPatterns).map(m => m.averageDaily));
  const peakMonthNum = Object.values(trends.seasonalPatterns).find(m => m.averageDaily === peakMonth)?.month;
  insights.push({
    type: 'seasonal',
    message: `${getMonthName(peakMonthNum)} is typically the busiest month`
  });
  
  // COVID impact insight
  if (trends.covidImpactAnalysis.recoveryRate > 50) {
    insights.push({
      type: 'recovery',
      message: `Metro ridership has shown strong recovery with ${trends.covidImpactAnalysis.recoveryRate.toFixed(1)}% increase post-COVID`
    });
  }
  
  return insights;
};

const getMonthName = (month) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month - 1];
};

module.exports = {
  getHistoricalRidershipData,
  getRidershipTrendsData,
  getRidershipByYearData,
  getRidershipByMonthData
};
