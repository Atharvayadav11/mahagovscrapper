import { smartGeocode, addDynamicCoordinatesToFIR, geocodeWithGooglePlaces } from './dynamic-geocoding.js';

// Test function for geocoding
async function testGeocoding() {
    console.log('🧪 Testing Google Places API Geocoding System\n');
    
    // Check if API key is set
    if (!process.env.GOOGLE_MAPS_API_KEY) {
        console.error('❌ GOOGLE_MAPS_API_KEY environment variable not set');
        console.log('Please set your Google API key:');
        console.log('export GOOGLE_MAPS_API_KEY="your_api_key_here"');
        return;
    }
    
    // Test individual geocoding with real police stations
    const testStations = [
        { policeStation: 'Dadar Police Station', district: 'Mumbai' },
        { policeStation: 'Colaba Police Station', district: 'Mumbai' },
        { policeStation: 'Pune City Police Station', district: 'Pune' },
        { policeStation: 'Nashik City Police Station', district: 'Nashik' }
    ];
    
    console.log('📍 Testing individual geocoding:');
    for (const station of testStations) {
        console.log(`\n🔍 Testing: ${station.policeStation}, ${station.district}`);
        const result = await smartGeocode(station.policeStation, station.district);
        
        if (result) {
            console.log(`✅ Found: ${result.lat}, ${result.lng}`);
            console.log(`   Name: ${result.name}`);
            console.log(`   Address: ${result.address}`);
            console.log(`   Place ID: ${result.placeId}`);
        } else {
            console.log(`❌ Not found`);
        }
        
        // Add small delay between requests
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('\n🧪 Testing batch geocoding:');
    const testFIRData = [
        {
            srNo: 1,
            state: 'MAHARASHTRA',
            district: 'NASHIK CITY',
            policeStation: 'ADAGAON POLICE STATION',
            year: 2025,
            firNumber: '258',
            registrationDate: '11/08/2025 17:52:50',
            firNoWithYear: '0258/2025',
            sections: 'Test section',
            hasDownloadButton: true
        },
        {
            srNo: 2,
            state: 'MAHARASHTRA',
            district: 'BRIHAN MUMBAI CITY',
            policeStation: 'COLABA POLICE STATION',
            year: 2025,
            firNumber: '259',
            registrationDate: '11/08/2025 18:00:00',
            firNoWithYear: '0259/2025',
            sections: 'Test section 2',
            hasDownloadButton: true
        }
    ];
    
    const firDataWithCoords = await addDynamicCoordinatesToFIR(testFIRData);
    
    console.log('\n📊 Results:');
    firDataWithCoords.forEach(fir => {
        console.log(`${fir.policeStation}: ${fir.coordinates ? `${fir.coordinates.lat}, ${fir.coordinates.lng}` : 'Not found'}`);
    });
}

// Run the test
if (import.meta.url === `file://${process.argv[1]}`) {
    testGeocoding().catch(console.error);
}
