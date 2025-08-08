const { 
  getHistoricalRidershipData, 
  getRidershipTrendsData,
  getRidershipByYearData,
  getRidershipByMonthData
} = require('../services/historicalService');

const getHistoricalRidership = async (req, res) => {
  try {
    const { startYear, endYear, station } = req.query;
    const ridershipData = await getHistoricalRidershipData({
      startYear: startYear ? parseInt(startYear) : 2018,
      endYear: endYear ? parseInt(endYear) : 2023,
      station
    });
    
    res.json({
      success: true,
      data: ridershipData,
      period: `${startYear || 2018}-${endYear || 2023}`,
      station: station || 'all',
      source: 'Data.gov.in and Delhi Economic Survey data'
    });
  } catch (error) {
    console.error('Error fetching historical ridership:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch historical ridership',
      message: error.message
    });
  }
};

const getRidershipTrends = async (req, res) => {
  try {
    const trendsData = await getRidershipTrendsData();
    
    res.json({
      success: true,
      data: trendsData,
      period: '2018-2023',
      source: 'Data.gov.in and Delhi Economic Survey data',
      analysis: 'Five-year trend analysis with COVID-19 impact consideration'
    });
  } catch (error) {
    console.error('Error fetching ridership trends:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch ridership trends',
      message: error.message
    });
  }
};

const getRidershipByYear = async (req, res) => {
  try {
    const { year } = req.params;
    const yearData = await getRidershipByYearData(parseInt(year));
    
    if (!yearData) {
      return res.status(404).json({
        success: false,
        error: 'No data available for the specified year'
      });
    }

    res.json({
      success: true,
      data: yearData,
      year: parseInt(year),
      source: 'Data.gov.in and Delhi Economic Survey data'
    });
  } catch (error) {
    console.error('Error fetching yearly ridership:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch yearly ridership',
      message: error.message
    });
  }
};

const getRidershipByMonth = async (req, res) => {
  try {
    const { year, month } = req.params;
    const monthData = await getRidershipByMonthData(parseInt(year), parseInt(month));
    
    if (!monthData) {
      return res.status(404).json({
        success: false,
        error: 'No data available for the specified month'
      });
    }

    res.json({
      success: true,
      data: monthData,
      year: parseInt(year),
      month: parseInt(month),
      source: 'Data.gov.in and Delhi Economic Survey data'
    });
  } catch (error) {
    console.error('Error fetching monthly ridership:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch monthly ridership',
      message: error.message
    });
  }
};

module.exports = {
  getHistoricalRidership,
  getRidershipTrends,
  getRidershipByYear,
  getRidershipByMonth
};
