import fs from 'fs/promises';
import { connectToMongoDB, getFIRsCollection, closeMongoDBConnection } from './mongodb-connection.js';

async function checkDuplicates() {
    try {
        console.log('🔍 Checking for duplicate FIR numbers in database...\n');
        
        await connectToMongoDB();
        const collection = await getFIRsCollection();
        
        // Get all FIR records
        const allFIRs = await collection.find({}).toArray();
        console.log(`📊 Total records in database: ${allFIRs.length}`);
        
        // Check for duplicate firNoWithYear
        const firNumbers = allFIRs.map(fir => fir.firNoWithYear);
        const uniqueFirNumbers = [...new Set(firNumbers)];
        
        console.log(`🔢 Unique FIR numbers: ${uniqueFirNumbers.length}`);
        console.log(`📝 Total FIR records: ${firNumbers.length}`);
        
        if (firNumbers.length !== uniqueFirNumbers.length) {
            console.log('❌ DUPLICATE FIR NUMBERS FOUND!');
            
            // Find duplicates
            const duplicates = {};
            firNumbers.forEach(firNo => {
                duplicates[firNo] = (duplicates[firNo] || 0) + 1;
            });
            
            Object.entries(duplicates).forEach(([firNo, count]) => {
                if (count > 1) {
                    console.log(`   ${firNo}: ${count} times`);
                }
            });
        } else {
            console.log('✅ No duplicate FIR numbers found');
        }
        
        // Show distribution by police station
        const stationStats = {};
        allFIRs.forEach(fir => {
            const key = `${fir.district} - ${fir.policeStation}`;
            stationStats[key] = (stationStats[key] || 0) + 1;
        });
        
        console.log('\n📈 Records by Police Station:');
        Object.entries(stationStats).forEach(([station, count]) => {
            console.log(`   ${station}: ${count} FIRs`);
        });
        
        // Show some sample FIR numbers
        console.log('\n📋 Sample FIR Numbers:');
        uniqueFirNumbers.slice(0, 10).forEach(firNo => {
            console.log(`   ${firNo}`);
        });
        
    } catch (error) {
        console.error('❌ Error checking duplicates:', error.message);
    } finally {
        await closeMongoDBConnection();
    }
}

// Run the check
if (import.meta.url === `file://${process.argv[1]}`) {
    checkDuplicates().catch(console.error);
}

export { checkDuplicates };
