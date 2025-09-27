import fs from 'fs/promises';
import path from 'path';

// Function to create .env file with Google API key
async function setupApiKey() {
    const apiKey = process.argv[2];
    
    if (!apiKey) {
        console.log('❌ Please provide your Google Maps API key');
        console.log('Usage: node setup-api-key.js YOUR_API_KEY');
        console.log('');
        console.log('Or set it as environment variable:');
        console.log('export GOOGLE_MAPS_API_KEY="your_api_key_here"');
        return;
    }
    
    // Create .env file
    const envContent = `GOOGLE_MAPS_API_KEY=${apiKey}\n`;
    
    try {
        await fs.writeFile('.env', envContent);
        console.log('✅ Created .env file with your Google Maps API key');
        console.log('🔑 API Key saved successfully');
        console.log('');
        console.log('Now you can run:');
        console.log('npm run test-geocoding');
        console.log('npm run add-coords');
        console.log('npm start');
    } catch (error) {
        console.error('❌ Error creating .env file:', error.message);
    }
}

// Function to load environment variables from .env file
export function loadEnvVariables() {
    try {
        const envContent = fs.readFileSync('.env', 'utf8');
        const lines = envContent.split('\n');
        
        for (const line of lines) {
            const [key, value] = line.split('=');
            if (key && value) {
                process.env[key.trim()] = value.trim();
            }
        }
        
        console.log('✅ Loaded environment variables from .env file');
    } catch (error) {
        console.log('⚠️  No .env file found, using system environment variables');
    }
}

// Run setup if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    setupApiKey().catch(console.error);
}
