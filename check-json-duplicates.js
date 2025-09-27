import fs from 'fs/promises';

async function checkJSONDuplicates() {
    try {
        console.log('🔍 Checking for duplicates in JSON files...\n');
        
        // Check all FIR JSON files
        const files = await fs.readdir('.');
        const firFiles = files.filter(file => 
            file.startsWith('fir-data-') && 
            file.endsWith('.json') && 
            !file.includes('-with-coords') &&
            !file.includes('all-fir-data')
        );
        
        for (const file of firFiles) {
            console.log(`📄 Checking: ${file}`);
            
            const data = await fs.readFile(file, 'utf8');
            const firData = JSON.parse(data);
            
            console.log(`   Total records: ${firData.length}`);
            
            // Check for duplicate firNoWithYear
            const firNumbers = firData.map(fir => fir.firNoWithYear);
            const uniqueFirNumbers = [...new Set(firNumbers)];
            
            console.log(`   Unique FIR numbers: ${uniqueFirNumbers.length}`);
            
            if (firNumbers.length !== uniqueFirNumbers.length) {
                console.log('   ❌ DUPLICATES FOUND!');
                
                // Find duplicates
                const duplicates = {};
                firNumbers.forEach(firNo => {
                    duplicates[firNo] = (duplicates[firNo] || 0) + 1;
                });
                
                let duplicateCount = 0;
                Object.entries(duplicates).forEach(([firNo, count]) => {
                    if (count > 1) {
                        console.log(`     ${firNo}: ${count} times`);
                        duplicateCount++;
                    }
                });
                
                console.log(`   📊 Total duplicate FIR numbers: ${duplicateCount}`);
            } else {
                console.log('   ✅ No duplicates found');
            }
            
            // Show first few FIR numbers
            console.log(`   📋 First 5 FIR numbers: ${firNumbers.slice(0, 5).join(', ')}`);
            console.log('');
        }
        
        // Check the combined file if it exists
        const combinedFiles = files.filter(file => 
            file.startsWith('all-fir-data-') && 
            file.endsWith('.json')
        );
        
        if (combinedFiles.length > 0) {
            console.log('📄 Checking combined file...');
            
            for (const file of combinedFiles) {
                console.log(`📄 Checking: ${file}`);
                
                const data = await fs.readFile(file, 'utf8');
                const firData = JSON.parse(data);
                
                console.log(`   Total records: ${firData.length}`);
                
                const firNumbers = firData.map(fir => fir.firNoWithYear);
                const uniqueFirNumbers = [...new Set(firNumbers)];
                
                console.log(`   Unique FIR numbers: ${uniqueFirNumbers.length}`);
                
                if (firNumbers.length !== uniqueFirNumbers.length) {
                    console.log('   ❌ DUPLICATES FOUND IN COMBINED FILE!');
                    
                    const duplicates = {};
                    firNumbers.forEach(firNo => {
                        duplicates[firNo] = (duplicates[firNo] || 0) + 1;
                    });
                    
                    let duplicateCount = 0;
                    Object.entries(duplicates).forEach(([firNo, count]) => {
                        if (count > 1) {
                            console.log(`     ${firNo}: ${count} times`);
                            duplicateCount++;
                        }
                    });
                    
                    console.log(`   📊 Total duplicate FIR numbers: ${duplicateCount}`);
                } else {
                    console.log('   ✅ No duplicates found');
                }
                
                console.log('');
            }
        }
        
    } catch (error) {
        console.error('❌ Error checking JSON duplicates:', error.message);
    }
}

// Run the check
if (import.meta.url === `file://${process.argv[1]}`) {
    checkJSONDuplicates().catch(console.error);
}

export { checkJSONDuplicates };
