const axios = require('axios');

const getRoutesData = async () => {
  try {
    // Try to fetch from OTD API first
    try {
      const response = await axios.get(`${process.env.OTD_BASE_URL}/staticDMRC/routes`, {
        headers: {
          'Authorization': `Bearer ${process.env.OTD_API_KEY}`
        }
      });
      return response.data;
    } catch (apiError) {
      console.log('OTD API not available, using mock data');
      return getMockRoutesData();
    }
  } catch (error) {
    console.error('Error fetching routes data:', error);
    throw error;
  }
};

const getRouteData = async (routeId) => {
  const routes = await getRoutesData();
  return routes.find(route => route.id === routeId || route.name.toLowerCase().includes(routeId.toLowerCase()));
};

const getRoutesByStationData = async (stationId) => {
  const routes = await getRoutesData();
  return routes.filter(route => 
    route.stations?.some(station => 
      station.id === stationId || station.name.toLowerCase().includes(stationId.toLowerCase())
    )
  );
};

const getMockRoutesData = () => {
  return [
    {
      id: 'BLUE_LINE',
      name: 'Blue Line',
      color: '#0047AB',
      totalStations: 50,
      totalDistance: 63.5,
      operationalHours: {
        start: '06:00',
        end: '23:00'
      },
      headway: {
        peak: 2.5,
        offPeak: 4,
        sunday: 5
      },
      stations: [
        'Dwarka Sector 21', 'Dwarka Sector 8', 'Dwarka Sector 9', 
        'Dwarka Sector 10', 'Dwarka Sector 11', 'Dwarka Sector 12',
        'Dwarka Sector 13', 'Dwarka Sector 14', 'Dwarka', 'Dwarka Mor',
        'Nawada', 'Uttam Nagar West', 'Uttam Nagar East', 'Janakpuri West',
        'Janakpuri East', 'Tilak Nagar', 'Subhash Nagar', 'Tagore Garden',
        'Rajouri Garden', 'Ramesh Nagar', 'Moti Nagar', 'Kirti Nagar',
        'Shadipur', 'Patel Nagar', 'Rajendra Place', 'Karol Bagh',
        'Jhandewalan', 'RK Ashram Marg', 'Rajiv Chowk', 'Barakhamba Road',
        'Mandi House', 'Supreme Court', 'Indraprastha', 'Yamuna Bank',
        'Akshardham', 'Mayur Vihar-I', 'Mayur Vihar Extension',
        'New Ashok Nagar', 'Noida Sector 15', 'Noida Sector 16',
        'Noida Sector 18', 'Botanical Garden', 'Golf Course',
        'Noida City Centre', 'Noida Sector 34', 'Noida Sector 52',
        'Noida Sector 61', 'Noida Sector 59', 'Noida Sector 62',
        'Electronic City'
      ]
    },
    {
      id: 'YELLOW_LINE',
      name: 'Yellow Line',
      color: '#FFFF00',
      totalStations: 37,
      totalDistance: 49,
      operationalHours: {
        start: '06:00',
        end: '23:00'
      },
      headway: {
        peak: 2.5,
        offPeak: 4,
        sunday: 5
      },
      stations: [
        'Millennium City Centre Gurugram', 'IFFCO Chowk', 'MG Road',
        'Sikanderpur', 'Guru Dronacharya', 'Arjan Garh', 'Ghitorni',
        'Sultan Pur', 'Chhattarpur', 'Qutab Minar', 'Saket',
        'Malviya Nagar', 'Hauz Khas', 'Green Park', 'AIIMS',
        'Race Course', 'Jor Bagh', 'INA', 'Central Secretariat',
        'Udyog Bhawan', 'Lok Kalyan Marg', 'Patel Chowk',
        'Rajiv Chowk', 'New Delhi', 'Chawri Bazar', 'Chandni Chowk',
        'Tis Hazari', 'Pulbangash', 'Pratap Nagar', 'Shastri Nagar',
        'Inderlok', 'Kanhaiya Nagar', 'Keshav Puram', 'Netaji Subhash Place',
        'Kohat Enclave', 'Pitam Pura', 'Rohini East', 'Rohini West',
        'Rithala'
      ]
    },
    {
      id: 'RED_LINE',
      name: 'Red Line',
      color: '#FF0000',
      totalStations: 29,
      totalDistance: 34.4,
      operationalHours: {
        start: '06:00',
        end: '23:00'
      },
      headway: {
        peak: 3,
        offPeak: 5,
        sunday: 6
      },
      stations: [
        'Rithala', 'Rohini East', 'Rohini West', 'Pitam Pura',
        'Kohat Enclave', 'Netaji Subhash Place', 'Keshav Puram',
        'Kanhaiya Nagar', 'Inderlok', 'Shastri Nagar', 'Pratap Nagar',
        'Pulbangash', 'Tis Hazari', 'Kashmere Gate', 'Lal Qila',
        'Jama Masjid', 'Delhi Gate', 'ITO', 'Mandi House',
        'Janpath', 'Central Secretariat', 'Khan Market', 'JLN Stadium',
        'Jangpura', 'Lajpat Nagar', 'Moolchand', 'Kailash Colony',
        'Nehru Place', 'Kalkaji Mandir'
      ]
    },
    {
      id: 'GREEN_LINE',
      name: 'Green Line',
      color: '#00FF00',
      totalStations: 21,
      totalDistance: 24,
      operationalHours: {
        start: '06:00',
        end: '23:00'
      },
      headway: {
        peak: 4,
        offPeak: 6,
        sunday: 7
      },
      stations: [
        'Inderlok', 'Ashok Park Main', 'Punjabi Bagh', 'Shivaji Park',
        'Madipur', 'Paschim Vihar East', 'Paschim Vihar West',
        'Peeragarhi', 'Udyog Nagar', 'Maharaja Surajmal Stadium',
        'Nangloi', 'Nangloi Railway Station', 'Rajdhani Park',
        'Mundka', 'Mundka Industrial Area', 'Ghevra Metro Station',
        'Tikri Kalan', 'Tikri Border', 'Pandit Shree Ram Sharma',
        'Bahadurgarh City', 'Brigadier Hoshiar Singh'
      ]
    },
    {
      id: 'VIOLET_LINE',
      name: 'Violet Line',
      color: '#8B00FF',
      totalStations: 35,
      totalDistance: 46.6,
      operationalHours: {
        start: '06:00',
        end: '23:00'
      },
      headway: {
        peak: 3,
        offPeak: 5,
        sunday: 6
      },
      stations: [
        'Kashmere Gate', 'Lal Qila', 'Jama Masjid', 'Delhi Gate',
        'ITO', 'Mandi House', 'Janpath', 'Central Secretariat',
        'Khan Market', 'JLN Stadium', 'Jangpura', 'Lajpat Nagar',
        'Moolchand', 'Kailash Colony', 'Nehru Place', 'Kalkaji Mandir',
        'Govind Puri', 'Harkesh Nagar Okhla', 'Jasola Apollo',
        'Sarita Vihar', 'Mohan Estate', 'Tughlakabad',
        'Badarpur Border', 'Sarai', 'NHPC Chowk', 'Mewala Maharajpur',
        'Sector 28', 'Badkal Mor', 'Old Faridabad', 'Neelam Chowk Ajronda',
        'Bata Chowk', 'Escorts Mujesar', 'Sant Surdas',
        'Sihi', 'Raja Nahar Singh'
      ]
    },
    {
      id: 'MAGENTA_LINE',
      name: 'Magenta Line',
      color: '#FF00FF',
      totalStations: 25,
      totalDistance: 38,
      operationalHours: {
        start: '06:00',
        end: '23:00'
      },
      headway: {
        peak: 3,
        offPeak: 5,
        sunday: 6
      },
      stations: [
        'Janakpuri West', 'Dabri Mor', 'Dashrath Puri',
        'Palam', 'Sadar Bazaar Cantonment', 'Terminal 1 IGI Airport',
        'Shankar Vihar', 'Vasant Vihar', 'Munirka', 'R K Puram',
        'IIT Delhi', 'Hauz Khas', 'Panchsheel Park', 'Chirag Delhi',
        'Greater Kailash', 'Nehru Enclave', 'Kalkaji Mandir',
        'Okhla NSIC', 'Sukhdev Vihar', 'Jamia Millia Islamia',
        'Okhla Vihar', 'Jasola Vihar Shaheen Bagh', 'Kalindi Kunj',
        'Okhla Bird Sanctuary', 'Botanical Garden'
      ]
    }
  ];
};

module.exports = {
  getRoutesData,
  getRouteData,
  getRoutesByStationData
};
