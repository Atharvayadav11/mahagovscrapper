import fs from 'fs/promises';
import path from 'path';
import { 
    insertFIRData, 
    createIndexes, 
    getFIRStatistics, 
    connectToMongoDB, 
    closeMongoDBConnection 
} from './mongodb-connection.js';
import { addCoordinatesToFIR } from './police-station-coordinates.js';

// Function to import a single JSON file to MongoDB
async function importJSONFileToMongoDB(filePath) {
    try {
        console.log(`📄 Importing: ${filePath}`);
        
        // Read the JSON file
        const data = await fs.readFile(filePath, 'utf8');
        const firData = JSON.parse(data);
        
        // Add coordinates if not already present
        const firDataWithCoords = firData[0]?.coordinates ? firData : await addCoordinatesToFIR(firData);
        
        // Insert into MongoDB
        const result = await insertFIRData(firDataWithCoords);
        
        console.log(`✅ Imported ${firData.length} FIR records`);
        return result;
    } catch (error) {
        console.error(`❌ Error importing ${filePath}:`, error.message);
        return null;
    }
}

// Function to find all FIR JSON files
async function findFIRFiles() {
    try {
        const files = await fs.readdir('.');
        return files.filter(file => 
            file.startsWith('fir-data-') && 
            file.endsWith('.json')
        );
    } catch (error) {
        console.error('Error reading directory:', error.message);
        return [];
    }
}

// Main function to import all FIR files to MongoDB
async function importAllFIRFilesToMongoDB() {
    try {
        console.log('🚀 Starting FIR data import to MongoDB...\n');
        
        // Connect to MongoDB
        await connectToMongoDB();
        
        // Create indexes for better performance
        await createIndexes();
        
        // Find all FIR JSON files
        const firFiles = await findFIRFiles();
        
        if (firFiles.length === 0) {
            console.log('❌ No FIR JSON files found');
            return;
        }
        
        console.log(`📁 Found ${firFiles.length} FIR files to import:`);
        firFiles.forEach(file => console.log(`  - ${file}`));
        console.log('');
        
        let totalImported = 0;
        let totalDuplicates = 0;
        
        // Import each file
        for (const file of firFiles) {
            const result = await importJSONFileToMongoDB(file);
            if (result) {
                totalImported += result.insertedCount || 0;
                totalDuplicates += result.duplicateCount || 0;
            }
            console.log(''); // Empty line for readability
        }
        
        // Get final statistics
        console.log('📊 Getting final statistics...');
        const stats = await getFIRStatistics();
        
        console.log('\n🎉 IMPORT COMPLETED!');
        console.log(`📝 Total new records imported: ${totalImported}`);
        console.log(`⚠️  Total duplicates skipped: ${totalDuplicates}`);
        console.log(`📊 Total records in database: ${stats.totalRecords}`);
        
        console.log('\n📈 Records by District:');
        stats.byDistrict.forEach(stat => {
            console.log(`  ${stat._id}: ${stat.count} records`);
        });
        
        console.log('\n📅 Records by Year:');
        stats.byYear.forEach(stat => {
            console.log(`  ${stat._id}: ${stat.count} records`);
        });
        
    } catch (error) {
        console.error('💥 Fatal error during import:', error.message);
    } finally {
        // Close MongoDB connection
        await closeMongoDBConnection();
    }
}

// Function to import a specific file
async function importSpecificFile(filename) {
    try {
        console.log(`🚀 Importing specific file: ${filename}\n`);
        
        await connectToMongoDB();
        await createIndexes();
        
        const result = await importJSONFileToMongoDB(filename);
        
        if (result) {
            const stats = await getFIRStatistics();
            console.log(`\n📊 Total records in database: ${stats.totalRecords}`);
        }
        
    } catch (error) {
        console.error('💥 Error importing specific file:', error.message);
    } finally {
        await closeMongoDBConnection();
    }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    const filename = process.argv[2];
    
    if (filename) {
        importSpecificFile(filename).catch(console.error);
    } else {
        importAllFIRFilesToMongoDB().catch(console.error);
    }
}

export { importAllFIRFilesToMongoDB, importSpecificFile };
