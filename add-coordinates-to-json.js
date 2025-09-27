import fs from 'fs/promises';
import path from 'path';
import { addCoordinatesToFIR } from './police-station-coordinates.js';

// Function to process a single JSON file
async function processJSONFile(filePath) {
    try {
        console.log(`📄 Processing: ${filePath}`);
        
        // Read the JSON file
        const data = await fs.readFile(filePath, 'utf8');
        const firData = JSON.parse(data);
        
        // Add coordinates to each FIR record
        const firDataWithCoords = await addCoordinatesToFIR(firData);
        
        // Create new filename with coordinates
        const dir = path.dirname(filePath);
        const filename = path.basename(filePath, '.json');
        const newFilePath = path.join(dir, `${filename}-with-coords.json`);
        
        // Write the updated data
        await fs.writeFile(newFilePath, JSON.stringify(firDataWithCoords, null, 2));
        
        console.log(`✅ Added coordinates to ${firDataWithCoords.length} FIR records`);
        console.log(`💾 Saved to: ${newFilePath}`);
        
        return firDataWithCoords;
    } catch (error) {
        console.error(`❌ Error processing ${filePath}:`, error.message);
        return null;
    }
}

// Function to find all FIR JSON files
async function findFIRFiles() {
    try {
        const files = await fs.readdir('.');
        return files.filter(file => 
            file.startsWith('fir-data-') && 
            file.endsWith('.json') && 
            !file.includes('-with-coords')
        );
    } catch (error) {
        console.error('Error reading directory:', error.message);
        return [];
    }
}

// Main function to process all FIR files
async function addCoordinatesToAllFIRFiles() {
    console.log('🚀 Starting to add coordinates to all FIR JSON files...\n');
    
    const firFiles = await findFIRFiles();
    
    if (firFiles.length === 0) {
        console.log('❌ No FIR JSON files found');
        return;
    }
    
    console.log(`📁 Found ${firFiles.length} FIR files to process:`);
    firFiles.forEach(file => console.log(`  - ${file}`));
    console.log('');
    
    const allProcessedData = [];
    
    for (const file of firFiles) {
        const processedData = await processJSONFile(file);
        if (processedData) {
            allProcessedData.push(...processedData);
        }
        console.log(''); // Empty line for readability
    }
    
    // Create a combined file with all data
    if (allProcessedData.length > 0) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const combinedFilePath = `all-fir-data-with-coords-${timestamp}.json`;
        
        await fs.writeFile(combinedFilePath, JSON.stringify(allProcessedData, null, 2));
        
        console.log('🎉 PROCESSING COMPLETED!');
        console.log(`📊 Total FIR records processed: ${allProcessedData.length}`);
        console.log(`💾 Combined file saved as: ${combinedFilePath}`);
        
        // Show statistics
        const districtStats = {};
        allProcessedData.forEach(fir => {
            districtStats[fir.district] = (districtStats[fir.district] || 0) + 1;
        });
        
        console.log('\n📈 Records by District:');
        Object.entries(districtStats).forEach(([district, count]) => {
            console.log(`  ${district}: ${count} records`);
        });
    }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    addCoordinatesToAllFIRFiles().catch(console.error);
}

export { addCoordinatesToAllFIRFiles, processJSONFile };
