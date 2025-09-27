// Police Station Coordinates Database
// This file contains coordinates for police stations across Maharashtra
// For unknown stations, use dynamic geocoding as fallback

import { smartGeocode } from './dynamic-geocoding.js';

export const policeStationCoordinates = {
    // Nashik City Police Stations
    "NASHIK CITY": {
        "ADAGAON POLICE STATION": { lat: 19.9975, lng: 73.7898 },
        "BHADRAKALI": { lat: 20.0064, lng: 73.7898 },
        "DEVLALI CAMP": { lat: 19.9167, lng: 73.8333 },
        "GANGAPUR": { lat: 20.0167, lng: 73.7667 },
        "NASIK ROAD": { lat: 19.9667, lng: 73.7500 },
        "PANCHAVATI": { lat: 20.0064, lng: 73.7898 },
        "SARKAR WADA": { lat: 20.0064, lng: 73.7898 },
        "SATPUR": { lat: 20.0064, lng: 73.7898 },
        "AMBAD": { lat: 19.9167, lng: 73.7500 },
        "UPANAGAR POLICE STATION": { lat: 20.0064, lng: 73.7898 },
        "MSEB POLICE STATION": { lat: 20.0064, lng: 73.7898 },
        "INDRA NAGAR POLICE STATION": { lat: 20.0064, lng: 73.7898 },
        "MHASRUL POLICE STATION": { lat: 20.0064, lng: 73.7898 },
        "MUMBAI NAKA POLICE STATION": { lat: 20.0064, lng: 73.7898 },
        "Nashik City Cyber Police Station": { lat: 20.0064, lng: 73.7898 }
    },
    
    // Mumbai Police Stations (BRIHAN MUMBAI CITY)
    "BRIHAN MUMBAI CITY": {
        "COLABA": { lat: 18.9201, lng: 72.8307 },
        "MARINE DRIVE": { lat: 18.9445, lng: 72.8234 },
        "WORLI": { lat: 19.0086, lng: 72.8219 },
        "BANDRA": { lat: 19.0544, lng: 72.8406 },
        "ANDHERI": { lat: 19.1136, lng: 72.8697 },
        "BORIVALI": { lat: 19.2313, lng: 72.8597 },
        "DADAR": { lat: 19.0176, lng: 72.8562 },
        "GOREGAON": { lat: 19.1546, lng: 72.8559 },
        "MALAD": { lat: 19.1869, lng: 72.8597 },
        "KURLA": { lat: 19.0850, lng: 72.8955 },
        "GOREGAON WEST": { lat: 19.1546, lng: 72.8559 },
        "KANDIVALI": { lat: 19.2038, lng: 72.8441 },
        "MULUND": { lat: 19.1738, lng: 72.9498 },
        "THANE": { lat: 19.2183, lng: 72.9781 },
        "VIKHROLI": { lat: 19.1125, lng: 72.9088 }
    },
    
    // Pune City Police Stations
    "PUNE CITY": {
        "SHIVAJINAGAR": { lat: 18.5204, lng: 73.8567 },
        "KOTHRUD": { lat: 18.5074, lng: 73.8077 },
        "HADAPSAR": { lat: 18.5204, lng: 73.8567 },
        "CHINCHWAD": { lat: 18.6298, lng: 73.7997 },
        "KHADKI": { lat: 18.5656, lng: 73.8567 },
        "WANOWRIE": { lat: 18.5204, lng: 73.8567 },
        "KARVE NAGAR": { lat: 18.5204, lng: 73.8567 },
        "DEHU ROAD": { lat: 18.5204, lng: 73.8567 },
        "LONIKAND": { lat: 18.5204, lng: 73.8567 },
        "MANJRI": { lat: 18.5204, lng: 73.8567 }
    },
    
    // Nagpur City Police Stations
    "NAGPUR CITY": {
        "KOTWALI": { lat: 21.1458, lng: 79.0882 },
        "SITABULDI": { lat: 21.1458, lng: 79.0882 },
        "AJNI": { lat: 21.1458, lng: 79.0882 },
        "SADAR": { lat: 21.1458, lng: 79.0882 },
        "GITTIKHADAN": { lat: 21.1458, lng: 79.0882 },
        "JARIPATKA": { lat: 21.1458, lng: 79.0882 },
        "LAKADGANJ": { lat: 21.1458, lng: 79.0882 },
        "DHANTOLI": { lat: 21.1458, lng: 79.0882 },
        "MANEWADA": { lat: 21.1458, lng: 79.0882 },
        "KAMPTEE": { lat: 21.1458, lng: 79.0882 }
    },
    
    // Thane City Police Stations
    "THANE CITY": {
        "THANE WEST": { lat: 19.2183, lng: 72.9781 },
        "THANE EAST": { lat: 19.2183, lng: 72.9781 },
        "KALWA": { lat: 19.2183, lng: 72.9781 },
        "MUMBRA": { lat: 19.2183, lng: 72.9781 },
        "DIVA": { lat: 19.2183, lng: 72.9781 },
        "VASANT VIHAR": { lat: 19.2183, lng: 72.9781 },
        "NAUPADA": { lat: 19.2183, lng: 72.9781 },
        "WAGLE ESTATE": { lat: 19.2183, lng: 72.9781 },
        "KOPRI": { lat: 19.2183, lng: 72.9781 },
        "SHREENAGAR": { lat: 19.2183, lng: 72.9781 }
    },
    
    // Aurangabad Police Stations
    "CHHATRAPATI SAMBHAJINAGAR CITY": {
        "CITY CHOWK": { lat: 19.8762, lng: 75.3433 },
        "JALNA ROAD": { lat: 19.8762, lng: 75.3433 },
        "CANAL ROAD": { lat: 19.8762, lng: 75.3433 },
        "CITY POLICE STATION": { lat: 19.8762, lng: 75.3433 },
        "NEW AURANGABAD": { lat: 19.8762, lng: 75.3433 },
        "OLD AURANGABAD": { lat: 19.8762, lng: 75.3433 },
        "PUNDLIK NAGAR": { lat: 19.8762, lng: 75.3433 },
        "SHIVAJI NAGAR": { lat: 19.8762, lng: 75.3433 },
        "WALUJ": { lat: 19.8762, lng: 75.3433 },
        "SAMBHAR NAGAR": { lat: 19.8762, lng: 75.3433 }
    }
};

// Function to get coordinates for a police station
export async function getPoliceStationCoordinates(district, policeStation) {
    const districtKey = district.toUpperCase();
    const stationKey = policeStation.toUpperCase();
    
    // Try exact match first
    if (policeStationCoordinates[districtKey] && policeStationCoordinates[districtKey][stationKey]) {
        return policeStationCoordinates[districtKey][stationKey];
    }
    
    // Try partial matches
    for (const [dist, stations] of Object.entries(policeStationCoordinates)) {
        if (dist.includes(districtKey) || districtKey.includes(dist)) {
            for (const [station, coords] of Object.entries(stations)) {
                if (station.includes(stationKey) || stationKey.includes(station)) {
                    return coords;
                }
            }
        }
    }
    
    // If not found in database, try dynamic geocoding
    console.log(`🔍 Police station not in database, geocoding: ${policeStation}, ${district}`);
    const geocodeResult = await smartGeocode(policeStation, district);
    
    if (geocodeResult) {
        return { lat: geocodeResult.lat, lng: geocodeResult.lng };
    }
    
    // Fallback to district coordinates
    return getDistrictCoordinates(districtKey);
}

// Function to get district-level coordinates (fallback)
export function getDistrictCoordinates(district) {
    const districtCoords = {
        "NASHIK CITY": { lat: 20.0064, lng: 73.7898 },
        "BRIHAN MUMBAI CITY": { lat: 19.0760, lng: 72.8777 },
        "PUNE CITY": { lat: 18.5204, lng: 73.8567 },
        "NAGPUR CITY": { lat: 21.1458, lng: 79.0882 },
        "THANE CITY": { lat: 19.2183, lng: 72.9781 },
        "CHHATRAPATI SAMBHAJINAGAR CITY": { lat: 19.8762, lng: 75.3433 },
        "AKOLA": { lat: 20.7000, lng: 77.0000 },
        "AMRAVATI CITY": { lat: 20.9374, lng: 77.7796 },
        "BEED": { lat: 18.9894, lng: 75.7561 },
        "BHANDARA": { lat: 21.1700, lng: 79.6600 },
        "BULDHANA": { lat: 20.5333, lng: 76.1833 },
        "CHANDRAPUR": { lat: 19.9615, lng: 79.2961 },
        "DHULE": { lat: 20.9014, lng: 74.7774 },
        "GADCHIROLI": { lat: 19.6667, lng: 80.0000 },
        "GONDIA": { lat: 21.4600, lng: 80.1900 },
        "HINGOLI": { lat: 19.7167, lng: 77.1500 },
        "JALGAON": { lat: 21.0077, lng: 75.5626 },
        "JALNA": { lat: 19.8410, lng: 75.8864 },
        "KOLHAPUR": { lat: 16.7050, lng: 74.2433 },
        "LATUR": { lat: 18.4088, lng: 76.5604 },
        "NANDED": { lat: 19.1530, lng: 77.3055 },
        "NANDURBAR": { lat: 21.3667, lng: 74.2400 },
        "NASHIK RURAL": { lat: 20.0064, lng: 73.7898 },
        "NAVI MUMBAI": { lat: 19.0330, lng: 73.0297 },
        "PALGHAR": { lat: 19.6969, lng: 72.7654 },
        "PARBHANI": { lat: 19.2500, lng: 76.7833 },
        "RAIGAD": { lat: 18.7500, lng: 73.4167 },
        "RATNAGIRI": { lat: 16.9944, lng: 73.3000 },
        "SANGLI": { lat: 16.8544, lng: 74.5642 },
        "SATARA": { lat: 17.6805, lng: 74.0183 },
        "SINDHUDURG": { lat: 16.1667, lng: 73.6667 },
        "SOLAPUR CITY": { lat: 17.6599, lng: 75.9064 },
        "WARDHA": { lat: 20.7453, lng: 78.6022 },
        "WASHIM": { lat: 20.1000, lng: 77.1500 },
        "YAVATMAL": { lat: 20.4000, lng: 78.1333 }
    };
    
    return districtCoords[district] || { lat: 19.7515, lng: 75.7139 }; // Default to Maharashtra center
}

// Function to add coordinates to FIR data
export async function addCoordinatesToFIR(firData) {
    const results = [];
    
    for (const fir of firData) {
        const coords = await getPoliceStationCoordinates(fir.district, fir.policeStation);
        results.push({
            ...fir,
            coordinates: {
                lat: coords.lat,
                lng: coords.lng
            }
        });
    }
    
    return results;
}
