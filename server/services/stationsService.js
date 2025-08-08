const axios = require('axios');
const path = require('path');
const fs = require('fs').promises;

// Load Delhi Metro stations data (mock data based on known stations)
const getStationsData = async () => {
  try {
    // Try to fetch from OTD API first
    try {
      const response = await axios.get(`${process.env.OTD_BASE_URL}/staticDMRC/stations`, {
        headers: {
          'Authorization': `Bearer ${process.env.OTD_API_KEY}`
        }
      });
      return response.data;
    } catch (apiError) {
      console.log('OTD API not available, using mock data');
      // Fall back to mock data
      return getMockStationsData();
    }
  } catch (error) {
    console.error('Error fetching stations data:', error);
    throw error;
  }
};

const getStationData = async (stationId) => {
  const stations = await getStationsData();
  return stations.find(station => station.id === stationId || station.name.toLowerCase().includes(stationId.toLowerCase()));
};

const getStationsByLineData = async (lineId) => {
  const stations = await getStationsData();
  return stations.filter(station => station.line === lineId || station.lines?.includes(lineId));
};

// Mock stations data based on known Delhi Metro stations
const getMockStationsData = () => {
  return [
    {
      id: 'RAJIV_CHOWK',
      name: 'Rajiv Chowk',
      lines: ['Blue', 'Yellow'],
      latitude: 28.6329,
      longitude: 77.2197,
      zone: 'Central',
      interchange: true,
      platforms: 4,
      openingYear: 2005
    },
    {
      id: 'KASHMERE_GATE',
      name: 'Kashmere Gate',
      lines: ['Red', 'Yellow', 'Violet'],
      latitude: 28.6667,
      longitude: 77.2271,
      zone: 'North',
      interchange: true,
      platforms: 6,
      openingYear: 2003
    },
    {
      id: 'NEW_DELHI',
      name: 'New Delhi',
      lines: ['Yellow', 'Airport Express'],
      latitude: 28.6414,
      longitude: 77.2094,
      zone: 'Central',
      interchange: true,
      platforms: 4,
      openingYear: 2005
    },
    {
      id: 'INDIRA_GANDHI_INTL_AIRPORT',
      name: 'Indira Gandhi International Airport',
      lines: ['Airport Express'],
      latitude: 28.5562,
      longitude: 77.1000,
      zone: 'South West',
      interchange: false,
      platforms: 2,
      openingYear: 2011
    },
    {
      id: 'CONNAUGHT_PLACE',
      name: 'Connaught Place',
      lines: ['Yellow'],
      latitude: 28.6315,
      longitude: 77.2167,
      zone: 'Central',
      interchange: false,
      platforms: 2,
      openingYear: 2005
    },
    {
      id: 'CHANDNI_CHOWK',
      name: 'Chandni Chowk',
      lines: ['Yellow'],
      latitude: 28.6571,
      longitude: 77.2301,
      zone: 'North',
      interchange: false,
      platforms: 2,
      openingYear: 2003
    },
    {
      id: 'DWARKA_SECTOR_21',
      name: 'Dwarka Sector 21',
      lines: ['Blue'],
      latitude: 28.5521,
      longitude: 77.0586,
      zone: 'South West',
      interchange: false,
      platforms: 2,
      openingYear: 2006
    },
    {
      id: 'HAUZ_KHAS',
      name: 'Hauz Khas',
      lines: ['Yellow', 'Magenta'],
      latitude: 28.5434,
      longitude: 77.2063,
      zone: 'South',
      interchange: true,
      platforms: 4,
      openingYear: 2010
    },
    {
      id: 'VAISHALI',
      name: 'Vaishali',
      lines: ['Blue'],
      latitude: 28.6487,
      longitude: 77.3441,
      zone: 'East',
      interchange: false,
      platforms: 2,
      openingYear: 2011
    },
    {
      id: 'HUDA_CITY_CENTRE',
      name: 'HUDA City Centre',
      lines: ['Yellow'],
      latitude: 28.4594,
      longitude: 77.0722,
      zone: 'South',
      interchange: false,
      platforms: 2,
      openingYear: 2010
    },
    {
      id: 'ANAND_VIHAR',
      name: 'Anand Vihar ISBT',
      lines: ['Blue'],
      latitude: 28.6469,
      longitude: 77.2961,
      zone: 'East',
      interchange: false,
      platforms: 2,
      openingYear: 2009
    },
    {
      id: 'BOTANICAL_GARDEN',
      name: 'Botanical Garden',
      lines: ['Blue', 'Magenta'],
      latitude: 28.5644,
      longitude: 77.3343,
      zone: 'South East',
      interchange: true,
      platforms: 4,
      openingYear: 2011
    },
    {
      id: 'GURGAON_MILLENNIUM_CITY',
      name: 'Millennium City Centre Gurugram',
      lines: ['Yellow'],
      latitude: 28.4137,
      longitude: 77.0710,
      zone: 'South',
      interchange: false,
      platforms: 2,
      openingYear: 2013
    },
    {
      id: 'KALKAJI_MANDIR',
      name: 'Kalkaji Mandir',
      lines: ['Magenta', 'Violet'],
      latitude: 28.5311,
      longitude: 77.2581,
      zone: 'South',
      interchange: true,
      platforms: 4,
      openingYear: 2010
    },
    {
      id: 'JANAKPURI_WEST',
      name: 'Janakpuri West',
      lines: ['Blue', 'Magenta'],
      latitude: 28.6219,
      longitude: 77.0854,
      zone: 'West',
      interchange: true,
      platforms: 4,
      openingYear: 2018
    }
  ];
};

module.exports = {
  getStationsData,
  getStationData,
  getStationsByLineData
};
