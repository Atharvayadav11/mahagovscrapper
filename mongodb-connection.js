import { MongoClient } from 'mongodb';

const MONGODB_URI = 'mongodb+srv://atharvayadav11:ashokvaishali@cluster0.twnwnbu.mongodb.net/media?retryWrites=true&w=majority';
const DATABASE_NAME = 'mediahack';
const COLLECTION_NAME = 'firs';

let client = null;
let database = null;

// Function to connect to MongoDB
export async function connectToMongoDB() {
    try {
        if (!client) {
            console.log('🔌 Connecting to MongoDB...');
            client = new MongoClient(MONGODB_URI);
            await client.connect();
            console.log('✅ Connected to MongoDB successfully');
        }
        
        if (!database) {
            database = client.db(DATABASE_NAME);
        }
        
        return database;
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        throw error;
    }
}

// Function to get the FIRs collection
export async function getFIRsCollection() {
    const db = await connectToMongoDB();
    return db.collection(COLLECTION_NAME);
}

// Function to insert FIR data into MongoDB
export async function insertFIRData(firDataArray) {
    try {
        const collection = await getFIRsCollection();
        
        console.log(`📝 Inserting ${firDataArray.length} FIR records into MongoDB...`);
        
        // Add timestamp to each record
        const timestamp = new Date();
        const firDataWithTimestamp = firDataArray.map(fir => ({
            ...fir,
            createdAt: timestamp,
            updatedAt: timestamp
        }));
        
        const result = await collection.insertMany(firDataWithTimestamp, { ordered: false });
        
        console.log(`✅ Successfully inserted ${result.insertedCount} FIR records`);
        
        if (result.insertedIds) {
            console.log(`📊 Inserted IDs: ${Object.keys(result.insertedIds).length} records`);
        }
        
        return result;
    } catch (error) {
        if (error.code === 11000) {
            console.log('⚠️  Some records already exist (duplicate key error)');
            // Try inserting one by one to handle duplicates gracefully
            return await insertFIRDataIndividually(firDataArray);
        } else {
            console.error('❌ Error inserting FIR data:', error.message);
            throw error;
        }
    }
}

// Function to insert FIR data one by one (for handling duplicates)
async function insertFIRDataIndividually(firDataArray) {
    const collection = await getFIRsCollection();
    let insertedCount = 0;
    let duplicateCount = 0;
    
    for (const fir of firDataArray) {
        try {
            const timestamp = new Date();
            await collection.insertOne({
                ...fir,
                createdAt: timestamp,
                updatedAt: timestamp
            });
            insertedCount++;
        } catch (error) {
            if (error.code === 11000) {
                duplicateCount++;
            } else {
                console.error(`Error inserting FIR ${fir.firNoWithYear}:`, error.message);
            }
        }
    }
    
    console.log(`✅ Inserted ${insertedCount} new records, skipped ${duplicateCount} duplicates`);
    return { insertedCount, duplicateCount };
}

// Function to get FIR data from MongoDB
export async function getFIRData(filters = {}) {
    try {
        const collection = await getFIRsCollection();
        
        const cursor = collection.find(filters);
        const firData = await cursor.toArray();
        
        console.log(`📊 Retrieved ${firData.length} FIR records from MongoDB`);
        return firData;
    } catch (error) {
        console.error('❌ Error retrieving FIR data:', error.message);
        throw error;
    }
}

// Function to get FIR statistics
export async function getFIRStatistics() {
    try {
        const collection = await getFIRsCollection();
        
        const totalCount = await collection.countDocuments();
        const districtStats = await collection.aggregate([
            { $group: { _id: '$district', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]).toArray();
        
        const yearStats = await collection.aggregate([
            { $group: { _id: '$year', count: { $sum: 1 } } },
            { $sort: { _id: -1 } }
        ]).toArray();
        
        return {
            totalRecords: totalCount,
            byDistrict: districtStats,
            byYear: yearStats
        };
    } catch (error) {
        console.error('❌ Error getting FIR statistics:', error.message);
        throw error;
    }
}

// Function to create indexes for better performance
export async function createIndexes() {
    try {
        const collection = await getFIRsCollection();
        
        console.log('🔍 Creating indexes for better performance...');
        
        // Create indexes
        await collection.createIndex({ district: 1 });
        await collection.createIndex({ policeStation: 1 });
        await collection.createIndex({ year: 1 });
        await collection.createIndex({ firNoWithYear: 1 }, { unique: true });
        await collection.createIndex({ registrationDate: 1 });
        await collection.createIndex({ 'coordinates.lat': 1, 'coordinates.lng': 1 });
        await collection.createIndex({ createdAt: 1 });
        
        console.log('✅ Indexes created successfully');
    } catch (error) {
        console.error('❌ Error creating indexes:', error.message);
        throw error;
    }
}

// Function to close MongoDB connection
export async function closeMongoDBConnection() {
    if (client) {
        await client.close();
        console.log('🔌 MongoDB connection closed');
    }
}

// Function to clear all FIR data (use with caution!)
export async function clearAllFIRData() {
    try {
        const collection = await getFIRsCollection();
        const result = await collection.deleteMany({});
        console.log(`🗑️  Deleted ${result.deletedCount} FIR records`);
        return result;
    } catch (error) {
        console.error('❌ Error clearing FIR data:', error.message);
        throw error;
    }
}
