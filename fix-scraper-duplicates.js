import fs from 'fs/promises';

// Function to remove duplicates from JSON files
async function removeDuplicatesFromJSON(filename) {
    try {
        console.log(`🧹 Removing duplicates from ${filename}...`);
        
        const data = await fs.readFile(filename, 'utf8');
        const firData = JSON.parse(data);
        
        console.log(`📊 Original records: ${firData.length}`);
        
        // Remove duplicates based on firNoWithYear
        const uniqueFIRs = [];
        const seenFIRs = new Set();
        
        for (const fir of firData) {
            if (!seenFIRs.has(fir.firNoWithYear)) {
                seenFIRs.add(fir.firNoWithYear);
                uniqueFIRs.push(fir);
            }
        }
        
        console.log(`📊 Unique records: ${uniqueFIRs.length}`);
        console.log(`🗑️  Removed ${firData.length - uniqueFIRs.length} duplicates`);
        
        // Create new filename
        const newFilename = filename.replace('.json', '-unique.json');
        
        // Save unique data
        await fs.writeFile(newFilename, JSON.stringify(uniqueFIRs, null, 2));
        
        console.log(`✅ Saved unique data to: ${newFilename}`);
        
        return newFilename;
    } catch (error) {
        console.error(`❌ Error processing ${filename}:`, error.message);
        return null;
    }
}

// Function to process all FIR JSON files
async function removeAllDuplicates() {
    try {
        console.log('🧹 Removing duplicates from all FIR JSON files...\n');
        
        const files = await fs.readdir('.');
        const firFiles = files.filter(file => 
            file.startsWith('fir-data-') && 
            file.endsWith('.json') && 
            !file.includes('-with-coords') &&
            !file.includes('-unique') &&
            !file.includes('all-fir-data')
        );
        
        if (firFiles.length === 0) {
            console.log('❌ No FIR JSON files found');
            return;
        }
        
        console.log(`📁 Found ${firFiles.length} files to process:`);
        firFiles.forEach(file => console.log(`  - ${file}`));
        console.log('');
        
        const uniqueFiles = [];
        
        for (const file of firFiles) {
            const uniqueFile = await removeDuplicatesFromJSON(file);
            if (uniqueFile) {
                uniqueFiles.push(uniqueFile);
            }
            console.log('');
        }
        
        // Create combined unique file
        if (uniqueFiles.length > 0) {
            console.log('📄 Creating combined unique file...');
            
            const allUniqueData = [];
            for (const file of uniqueFiles) {
                const data = await fs.readFile(file, 'utf8');
                const firData = JSON.parse(data);
                allUniqueData.push(...firData);
            }
            
            // Remove duplicates from combined data
            const seenFIRs = new Set();
            const finalUniqueData = [];
            
            for (const fir of allUniqueData) {
                if (!seenFIRs.has(fir.firNoWithYear)) {
                    seenFIRs.add(fir.firNoWithYear);
                    finalUniqueData.push(fir);
                }
            }
            
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const combinedFilename = `all-fir-data-unique-${timestamp}.json`;
            
            await fs.writeFile(combinedFilename, JSON.stringify(finalUniqueData, null, 2));
            
            console.log(`✅ Created combined unique file: ${combinedFilename}`);
            console.log(`📊 Total unique FIR records: ${finalUniqueData.length}`);
            
            // Show statistics
            const districtStats = {};
            finalUniqueData.forEach(fir => {
                districtStats[fir.district] = (districtStats[fir.district] || 0) + 1;
            });
            
            console.log('\n📈 Records by District:');
            Object.entries(districtStats).forEach(([district, count]) => {
                console.log(`  ${district}: ${count} records`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error removing duplicates:', error.message);
    }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    removeAllDuplicates().catch(console.error);
}

export { removeDuplicatesFromJSON, removeAllDuplicates };
