# 🗺️ Google Places API Setup

Perfect! You're right - Google Places API is the best choice for finding police stations by name. Here's how to set it up:

## 🚀 **Quick Setup**

### **1. Set Your API Key**
```bash
# Option 1: Using the setup script
npm run setup-api YOUR_GOOGLE_API_KEY

# Option 2: Environment variable
export GOOGLE_MAPS_API_KEY="your_api_key_here"
```

### **2. Test It**
```bash
npm run test-geocoding
```

## 🔑 **Getting Google API Key**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable **Places API**
4. Go to **Credentials** → **Create Credentials** → **API Key**
5. Copy your API key

## 📊 **What Google Places API Returns**

### **Text Search Query:**
```
"Colaba Police Station Mumbai Maharashtra India"
```

### **Response:**
```json
{
  "results": [
    {
      "name": "Colaba Police Station",
      "geometry": {
        "location": { "lat": 18.9201, "lng": 72.8307 }
      },
      "formatted_address": "Swami Vivekanand Rd, Colaba, Mumbai",
      "place_id": "ChIJ..."
    }
  ]
}
```

## 🎯 **Benefits of Google Places API**

- **✅ Accurate**: Finds exact police stations by name
- **✅ Fast**: High rate limits (50 requests/second)
- **✅ Rich Data**: Returns name, address, coordinates, place_id
- **✅ Indian Coverage**: Excellent for Indian police stations
- **✅ No Geocoding**: Direct place search (better than address geocoding)

## 🧪 **Test Examples**

The test script will try these police stations:
- Dadar Police Station, Mumbai
- Colaba Police Station, Mumbai  
- Pune City Police Station, Pune
- Nashik City Police Station, Nashik

## 💰 **Cost Information**

- **Text Search**: $32 per 1000 requests
- **Place Details**: $17 per 1000 requests
- **Free Tier**: $200 credit per month (new accounts)

For your use case, you'll mainly use Text Search API.

## 🔧 **Usage in Your Code**

```javascript
import { smartGeocode } from './dynamic-geocoding.js';

// This will search Google Places API
const result = await smartGeocode('Colaba Police Station', 'Mumbai');

console.log(result);
// {
//   lat: 18.9201,
//   lng: 72.8307,
//   name: "Colaba Police Station",
//   address: "Swami Vivekanand Rd, Colaba, Mumbai",
//   placeId: "ChIJ...",
//   confidence: 0.95
// }
```

## 🚀 **Ready to Use**

Once you set your API key, all these commands will work:

```bash
npm run test-geocoding    # Test geocoding
npm run add-coords        # Add coordinates to existing JSON files
npm start                 # Run scraper with live geocoding
npm run import-mongodb    # Import to MongoDB with coordinates
```

The system will automatically find coordinates for any police station using Google Places API! 🎉
