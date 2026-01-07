require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('../src/models/User');
const SafetyZone = require('../src/models/SafetyZone');
const Location = require('../src/models/Location');
const Alert = require('../src/models/Alert');
const Case = require('../src/models/Case');
const DigitalID = require('../src/models/DigitalID');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

// Clear existing data
const clearData = async () => {
  try {
    await User.deleteMany({});
    await SafetyZone.deleteMany({});
    await Location.deleteMany({});
    await Alert.deleteMany({});
    await Case.deleteMany({});
    await DigitalID.deleteMany({});
    console.log('🗑️  Existing data cleared');
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};

// Seed Users
const seedUsers = async () => {
  try {
    const hashedPassword = await bcrypt.hash('Test@123', 10);

    // Create Tourists
    const tourists = await User.insertMany([
      {
        name: 'John Doe',
        email: 'tourist@test.com',
        password: hashedPassword,
        phone: '+919876543210',
        role: 'TOURIST',
        emergencyContacts: [
          {
            name: 'Jane Doe',
            phone: '+919876543211',
            relationship: 'Wife',
          },
        ],
      },
      {
        name: 'Alice Smith',
        email: 'alice@test.com',
        password: hashedPassword,
        phone: '+919876543212',
        role: 'TOURIST',
        emergencyContacts: [
          {
            name: 'Bob Smith',
            phone: '+919876543213',
            relationship: 'Husband',
          },
        ],
      },
      {
        name: 'Mike Wilson',
        email: 'mike@test.com',
        password: hashedPassword,
        phone: '+919876543214',
        role: 'TOURIST',
      },
    ]);

    // Create Authorities
    const authorities = await User.insertMany([
      {
        name: 'Officer Sharma',
        email: 'authority@test.com',
        password: hashedPassword,
        phone: '+919876543220',
        role: 'AUTHORITY',
        badgeNumber: 'AUTH-001',
        department: 'Delhi Police',
      },
      {
        name: 'Officer Kumar',
        email: 'officer.kumar@test.com',
        password: hashedPassword,
        phone: '+919876543221',
        role: 'AUTHORITY',
        badgeNumber: 'AUTH-002',
        department: 'Tourism Department',
      },
    ]);

    console.log('✅ Users seeded:', tourists.length + authorities.length);
    return { tourists, authorities };
  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
};

// Seed Safety Zones
const seedSafetyZones = async () => {
  try {
    const zones = await SafetyZone.insertMany([
      {
        name: 'High Risk Zone - Northeast Delhi',
        riskLevel: 'HIGH',
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [77.25, 28.72],
              [77.30, 28.72],
              [77.30, 28.68],
              [77.25, 28.68],
              [77.25, 28.72],
            ],
          ],
        },
        description: 'Remote area with limited police presence',
        guidelines: 'Travel in groups, inform authorities before entering',
        activeIncidents: 2,
        activeTourists: 5,
      },
      {
        name: 'Medium Risk Zone - Central Delhi',
        riskLevel: 'MEDIUM',
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [77.20, 28.65],
              [77.24, 28.65],
              [77.24, 28.60],
              [77.20, 28.60],
              [77.20, 28.65],
            ],
          ],
        },
        description: 'Crowded tourist areas',
        guidelines: 'Keep valuables safe, stay alert',
        activeIncidents: 1,
        activeTourists: 150,
      },
      {
        name: 'Low Risk Zone - Connaught Place',
        riskLevel: 'LOW',
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [77.21, 28.63],
              [77.22, 28.63],
              [77.22, 28.62],
              [77.21, 28.62],
              [77.21, 28.63],
            ],
          ],
        },
        description: 'Well-patrolled commercial area',
        guidelines: 'Standard safety precautions',
        activeIncidents: 0,
        activeTourists: 500,
      },
    ]);

    console.log('✅ Safety Zones seeded:', zones.length);
    return zones;
  } catch (error) {
    console.error('Error seeding safety zones:', error);
    throw error;
  }
};

// Seed Locations
const seedLocations = async (tourists, zones) => {
  try {
    const locations = await Location.insertMany([
      {
        touristId: tourists[0]._id,
        coordinates: {
          type: 'Point',
          coordinates: [77.2167, 28.6358], // Delhi coordinates
        },
        accuracy: 10,
        timestamp: new Date(),
        currentZone: zones[2]._id, // Low risk zone
        riskLevel: 'LOW',
      },
      {
        touristId: tourists[1]._id,
        coordinates: {
          type: 'Point',
          coordinates: [77.2750, 28.7041],
        },
        accuracy: 15,
        timestamp: new Date(),
        currentZone: zones[0]._id, // High risk zone
        riskLevel: 'HIGH',
      },
      {
        touristId: tourists[2]._id,
        coordinates: {
          type: 'Point',
          coordinates: [77.2219, 28.6289],
        },
        accuracy: 12,
        timestamp: new Date(),
        currentZone: zones[1]._id, // Medium risk zone
        riskLevel: 'MEDIUM',
      },
    ]);

    console.log('✅ Locations seeded:', locations.length);
    return locations;
  } catch (error) {
    console.error('Error seeding locations:', error);
    throw error;
  }
};

// Seed Alerts
const seedAlerts = async (tourists, authorities) => {
  try {
    const alerts = await Alert.insertMany([
      {
        type: 'PANIC',
        touristId: tourists[0]._id,
        location: {
          type: 'Point',
          coordinates: [77.2167, 28.6358],
        },
        status: 'ACTIVE',
        priority: 'CRITICAL',
        description: 'Emergency SOS triggered',
        metadata: {
          batteryLevel: 25,
          networkStatus: 'WEAK',
        },
      },
      {
        type: 'GEO_FENCE',
        touristId: tourists[1]._id,
        location: {
          type: 'Point',
          coordinates: [77.2750, 28.7041],
        },
        status: 'ACKNOWLEDGED',
        priority: 'HIGH',
        assignedOfficer: authorities[0]._id,
        description: 'Tourist entered high-risk zone',
        acknowledgedAt: new Date(Date.now() - 10 * 60 * 1000), // 10 mins ago
      },
      {
        type: 'INACTIVITY',
        touristId: tourists[2]._id,
        location: {
          type: 'Point',
          coordinates: [77.2219, 28.6289],
        },
        status: 'RESOLVED',
        priority: 'MEDIUM',
        assignedOfficer: authorities[1]._id,
        description: 'No movement detected for 2 hours',
        acknowledgedAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        resolvedAt: new Date(),
      },
    ]);

    console.log('✅ Alerts seeded:', alerts.length);
    return alerts;
  } catch (error) {
    console.error('Error seeding alerts:', error);
    throw error;
  }
};

// Seed Cases
const seedCases = async (tourists, authorities, alerts) => {
  try {
    const cases = await Case.insertMany([
      {
        caseId: 'CASE-0001',
        title: 'Missing Tourist - High Risk Area',
        description: 'Tourist not responding after entering high-risk zone',
        touristId: tourists[1]._id,
        officerId: authorities[0]._id,
        status: 'OPEN',
        priority: 'CRITICAL',
        location: {
          type: 'Point',
          coordinates: [77.2750, 28.7041],
        },
        alertId: alerts[1]._id,
        timeline: [
          {
            action: 'Case created from geo-fence alert',
            performedBy: authorities[0]._id,
            timestamp: new Date(),
          },
        ],
      },
      {
        caseId: 'CASE-0002',
        title: 'Theft Incident',
        description: 'Tourist reported stolen belongings',
        touristId: tourists[0]._id,
        officerId: authorities[1]._id,
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        location: {
          type: 'Point',
          coordinates: [77.2167, 28.6358],
        },
        evidence: [
          {
            type: 'PHOTO',
            url: 'https://example.com/evidence1.jpg',
            uploadedAt: new Date(),
          },
        ],
        timeline: [
          {
            action: 'Case created',
            performedBy: authorities[1]._id,
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
          },
          {
            action: 'Evidence uploaded',
            performedBy: authorities[1]._id,
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
          },
        ],
      },
      {
        caseId: 'CASE-0003',
        title: 'Medical Emergency',
        description: 'Tourist required medical assistance',
        touristId: tourists[2]._id,
        officerId: authorities[0]._id,
        status: 'RESOLVED',
        priority: 'HIGH',
        location: {
          type: 'Point',
          coordinates: [77.2219, 28.6289],
        },
        alertId: alerts[2]._id,
        timeline: [
          {
            action: 'Case created',
            performedBy: authorities[0]._id,
            timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
          },
          {
            action: 'Ambulance dispatched',
            performedBy: authorities[0]._id,
            timestamp: new Date(Date.now() - 47 * 60 * 60 * 1000),
          },
          {
            action: 'Case resolved',
            performedBy: authorities[0]._id,
            timestamp: new Date(Date.now() - 46 * 60 * 60 * 1000),
          },
        ],
      },
    ]);

    console.log('✅ Cases seeded:', cases.length);
    return cases;
  } catch (error) {
    console.error('Error seeding cases:', error);
    throw error;
  }
};

// Seed Digital IDs
const seedDigitalIDs = async (tourists) => {
  try {
    const digitalIDs = await DigitalID.insertMany([
      {
        touristId: tourists[0]._id,
        blockchainHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...',
        validFrom: new Date('2026-01-01'),
        validUntil: new Date('2027-01-01'),
        status: 'ACTIVE',
        metadata: {
          passportNumber: 'P12345678',
          nationality: 'Indian',
          issueDate: new Date('2026-01-01'),
        },
      },
      {
        touristId: tourists[1]._id,
        blockchainHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...',
        validFrom: new Date('2026-01-01'),
        validUntil: new Date('2027-01-01'),
        status: 'ACTIVE',
        metadata: {
          passportNumber: 'P87654321',
          nationality: 'American',
          issueDate: new Date('2026-01-01'),
        },
      },
    ]);

    // Update users with digital ID hash
    await User.findByIdAndUpdate(tourists[0]._id, {
      digitalIDHash: digitalIDs[0].blockchainHash,
    });
    await User.findByIdAndUpdate(tourists[1]._id, {
      digitalIDHash: digitalIDs[1].blockchainHash,
    });

    console.log('✅ Digital IDs seeded:', digitalIDs.length);
    return digitalIDs;
  } catch (error) {
    console.error('Error seeding digital IDs:', error);
    throw error;
  }
};

// Create Indexes for Performance
const createIndexes = async () => {
  try {
    // Location indexes
    await Location.collection.createIndex({ coordinates: '2dsphere' });
    await Location.collection.createIndex({ touristId: 1, timestamp: -1 });

    // Alert indexes
    await Alert.collection.createIndex({ coordinates: '2dsphere' });
    await Alert.collection.createIndex({ touristId: 1, status: 1 });
    await Alert.collection.createIndex({ createdAt: -1 });

    // Case indexes
    await Case.collection.createIndex({ caseId: 1 });
    await Case.collection.createIndex({ touristId: 1 });
    await Case.collection.createIndex({ status: 1 });

    // SafetyZone indexes
    await SafetyZone.collection.createIndex({ geometry: '2dsphere' });

    console.log('✅ Database indexes created');
  } catch (error) {
    console.error('Error creating indexes:', error);
  }
};

// Main seed function
const seedDatabase = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Starting database seeding...\n');
    
    await clearData();
    
    const { tourists, authorities } = await seedUsers();
    const zones = await seedSafetyZones();
    const locations = await seedLocations(tourists, zones);
    const alerts = await seedAlerts(tourists, authorities);
    const cases = await seedCases(tourists, authorities, alerts);
    const digitalIDs = await seedDigitalIDs(tourists);
    
    await createIndexes();
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: ${tourists.length + authorities.length}`);
    console.log(`   - Safety Zones: ${zones.length}`);
    console.log(`   - Locations: ${locations.length}`);
    console.log(`   - Alerts: ${alerts.length}`);
    console.log(`   - Cases: ${cases.length}`);
    console.log(`   - Digital IDs: ${digitalIDs.length}`);
    console.log('\n📝 Test Credentials:');
    console.log('   Tourist: tourist@test.com / Test@123');
    console.log('   Authority: authority@test.com / Test@123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run seeding
seedDatabase();