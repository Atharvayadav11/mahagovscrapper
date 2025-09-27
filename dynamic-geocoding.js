import axios from 'axios';
import { loadEnvVariables } from './setup-api-key.js';

// Load environment variables
loadEnvVariables();

// Google Places API Configuration
const GOOGLE_PLACES_CONFIG = {
    textSearchUrl: 'https://maps.googleapis.com/maps/api/place/textsearch/json',
    placeDetailsUrl: 'https://maps.googleapis.com/maps/api/place/details/json'
};

// Function to geocode using Google Places API Text Search
export async function geocodeWithGooglePlaces(policeStation, district, apiKey) {
    try {
        // Construct search query: "Police Station Name District Maharashtra India"
        const query = `${policeStation} ${district} Maharashtra India`;
        
        const response = await axios.get(GOOGLE_PLACES_CONFIG.textSearchUrl, {
            params: {
                query: query,
                key: apiKey
            }
        });
        
        if (response.data.status === 'OK' && response.data.results.length > 0) {
            const result = response.data.results[0];
            const location = result.geometry.location;
            
            return {
                lat: location.lat,
                lng: location.lng,
                name: result.name,
                address: result.formatted_address,
                placeId: result.place_id,
                confidence: 0.95 // Google Places is very accurate
            };
        }
        
        return null;
    } catch (error) {
        console.error('Google Places API error:', error.message);
        return null;
    }
}

// Function to get additional details using Google Places Details API
export async function getPlaceDetails(placeId, apiKey) {
    try {
        const response = await axios.get(GOOGLE_PLACES_CONFIG.placeDetailsUrl, {
            params: {
                place_id: placeId,
                key: apiKey,
                fields: 'name,formatted_address,geometry,formatted_phone_number,opening_hours,website'
            }
        });
        
        if (response.data.status === 'OK') {
            const result = response.data.result;
            return {
                name: result.name,
                address: result.formatted_address,
                phone: result.formatted_phone_number,
                openingHours: result.opening_hours,
                website: result.website,
                geometry: result.geometry
            };
        }
        
        return null;
    } catch (error) {
        console.error('Google Places Details API error:', error.message);
        return null;
    }
}

// Smart geocoding function using Google Places API
export async function smartGeocode(policeStation, district, state = 'Maharashtra') {
    console.log(`🔍 Geocoding: ${policeStation}, ${district}`);
    
    // Get Google API key from environment
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
        console.error('❌ GOOGLE_MAPS_API_KEY environment variable not set');
        return null;
    }
    
    // Use Google Places API for police station search
    const result = await geocodeWithGooglePlaces(policeStation, district, apiKey);
    
    if (result) {
        console.log(`✅ Found coordinates: ${result.lat}, ${result.lng}`);
        console.log(`   Name: ${result.name}`);
        console.log(`   Address: ${result.address}`);
        return result;
    }
    
    console.log(`❌ Could not find: ${policeStation}, ${district}`);
    return null;
}

// Function to geocode multiple addresses with rate limiting
export async function batchGeocode(addresses, delayBetweenRequests = 100) {
    const results = [];
    
    for (let i = 0; i < addresses.length; i++) {
        const address = addresses[i];
        console.log(`📍 Processing ${i + 1}/${addresses.length}: ${address.policeStation}`);
        
        const result = await smartGeocode(address.policeStation, address.district);
        
        results.push({
            ...address,
            coordinates: result ? { lat: result.lat, lng: result.lng } : null,
            placeInfo: result ? {
                name: result.name,
                address: result.address,
                placeId: result.placeId
            } : null,
            geocoded: !!result
        });
        
        // Add small delay between requests (Google allows high rate limits)
        if (i < addresses.length - 1) {
            await new Promise(resolve => setTimeout(resolve, delayBetweenRequests));
        }
    }
    
    return results;
}

// Function to add coordinates to FIR data using dynamic geocoding
export async function addDynamicCoordinatesToFIR(firDataArray) {
    console.log(`🚀 Starting dynamic geocoding for ${firDataArray.length} FIR records...`);
    
    // Get unique police stations
    const uniqueStations = new Map();
    firDataArray.forEach(fir => {
        const key = `${fir.district}|${fir.policeStation}`;
        if (!uniqueStations.has(key)) {
            uniqueStations.set(key, {
                district: fir.district,
                policeStation: fir.policeStation
            });
        }
    });
    
    console.log(`📍 Found ${uniqueStations.size} unique police stations to geocode`);
    
    // Geocode all unique stations
    const stationCoordinates = new Map();
    const addresses = Array.from(uniqueStations.values());
    const geocodedResults = await batchGeocode(addresses);
    
    // Create lookup map
    geocodedResults.forEach(result => {
        const key = `${result.district}|${result.policeStation}`;
        if (result.coordinates) {
            stationCoordinates.set(key, result.coordinates);
        }
    });
    
    // Add coordinates to all FIR records
    const firDataWithCoords = firDataArray.map(fir => {
        const key = `${fir.district}|${fir.policeStation}`;
        const coordinates = stationCoordinates.get(key);
        
        return {
            ...fir,
            coordinates: coordinates || null,
            coordinatesSource: coordinates ? 'geocoded' : 'not_found'
        };
    });
    
    const geocodedCount = firDataWithCoords.filter(fir => fir.coordinates).length;
    console.log(`✅ Successfully geocoded ${geocodedCount}/${firDataArray.length} records`);
    
    return firDataWithCoords;
}
