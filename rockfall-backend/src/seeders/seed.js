require('dotenv').config();
const { connectSQL, connectMongoDB, sequelize } = require('../config/database');

// SQL Models
const User = require('../models/sql/User');
const UserSession = require('../models/sql/UserSession');

// MongoDB Models
const Zone = require('../models/mongodb/Zone');
const Sensor = require('../models/mongodb/Sensor');
const RiskAssessment = require('../models/mongodb/RiskAssessment');
const Alert = require('../models/mongodb/Alert');
const Incident = require('../models/mongodb/Incident');
const WorkAssignment = require('../models/mongodb/WorkAssignment');

// ─── Seed Users (SQL) ────────────────────────────────────────────────────────
const seedUsers = async () => {
  console.log('📝 Seeding users...');

  const users = [
    {
      username: 'miner1',
      passwordHash: 'miner123', // Will be hashed by User.beforeCreate hook
      role: 'miner',
      fullName: 'Arjun Mehta',
      email: 'arjun@mine.com',
      phoneNumber: '+91-9876543210',
      active: true,
    },
    {
      username: 'miner2',
      passwordHash: 'miner123',
      role: 'miner',
      fullName: 'Ravi Kumar',
      email: 'ravi@mine.com',
      phoneNumber: '+91-9876543211',
      active: true,
    },
    {
      username: 'planner1',
      passwordHash: 'planner123',
      role: 'planner',
      fullName: 'Priya Sharma',
      email: 'priya@mine.com',
      phoneNumber: '+91-9876543212',
      active: true,
    },
    {
      username: 'admin1',
      passwordHash: 'admin123',
      role: 'administrator',
      fullName: 'Admin User',
      email: 'admin@mine.com',
      phoneNumber: '+91-9876543213',
      active: true,
    },
  ];

  // Create users one by one to trigger beforeCreate hook properly
  for (const userData of users) {
    await User.create(userData);
  }

  console.log('✅ Users seeded');
};

// ─── Seed Zones (MongoDB) ────────────────────────────────────────────────────
const seedZones = async () => {
  console.log('📝 Seeding zones...');

  const zones = [
    {
      zoneName: 'Zone A - North Face',
      boundary: {
        type: 'Polygon',
        coordinates: [
          [
            [78.95, 20.59],
            [78.96, 20.59],
            [78.96, 20.60],
            [78.95, 20.60],
            [78.95, 20.59],
          ],
        ],
      },
      zoneType: 'working_area',
    },
    {
      zoneName: 'Zone B - East Slope',
      boundary: {
        type: 'Polygon',
        coordinates: [
          [
            [78.97, 20.59],
            [78.98, 20.59],
            [78.98, 20.60],
            [78.97, 20.60],
            [78.97, 20.59],
          ],
        ],
      },
      zoneType: 'working_area',
    },
    {
      zoneName: 'Zone C - Transport Route',
      boundary: {
        type: 'Polygon',
        coordinates: [
          [
            [78.95, 20.61],
            [78.96, 20.61],
            [78.96, 20.62],
            [78.95, 20.62],
            [78.95, 20.61],
          ],
        ],
      },
      zoneType: 'transport_route',
    },
    {
      zoneName: 'Zone D - Restricted Area',
      boundary: {
        type: 'Polygon',
        coordinates: [
          [
            [78.97, 20.61],
            [78.98, 20.61],
            [78.98, 20.62],
            [78.97, 20.62],
            [78.97, 20.61],
          ],
        ],
      },
      zoneType: 'restricted',
    },
  ];

  const createdZones = await Zone.insertMany(zones);
  console.log('✅ Zones seeded');
  return createdZones;
};

// ─── Seed Sensors (MongoDB) ──────────────────────────────────────────────────
const seedSensors = async () => {
  console.log('📝 Seeding sensors...');

  const sensors = [
    {
      sensorId: 'LDR-001',
      sensorType: 'lidar',
      location: {
        type: 'Point',
        coordinates: [78.955, 20.595],
      },
      status: 'active',
      lastCommunication: new Date(),
    },
    {
      sensorId: 'LDR-002',
      sensorType: 'lidar',
      location: {
        type: 'Point',
        coordinates: [78.975, 20.595],
      },
      status: 'maintenance',
      lastCommunication: new Date(Date.now() - 3600000), // 1 hour ago
    },
    {
      sensorId: 'SES-001',
      sensorType: 'seismic',
      location: {
        type: 'Point',
        coordinates: [78.955, 20.615],
      },
      status: 'active',
      lastCommunication: new Date(),
    },
    {
      sensorId: 'SES-002',
      sensorType: 'seismic',
      location: {
        type: 'Point',
        coordinates: [78.975, 20.615],
      },
      status: 'inactive',
      lastCommunication: new Date(Date.now() - 7200000), // 2 hours ago
    },
    {
      sensorId: 'SES-003',
      sensorType: 'seismic',
      location: {
        type: 'Point',
        coordinates: [78.96, 20.605],
      },
      status: 'active',
      lastCommunication: new Date(),
    },
  ];

  const createdSensors = await Sensor.insertMany(sensors);
  console.log('✅ Sensors seeded');
  return createdSensors;
};

// ─── Seed Risk Assessments (MongoDB) ─────────────────────────────────────────
const seedRiskAssessments = async (zones, sensors) => {
  console.log('📝 Seeding risk assessments...');

  const risks = [
    {
      zoneId: zones[0]._id, // Zone A
      riskLevel: 'high',
      confidenceScore: 0.87,
      contributingSensors: [sensors[0]._id, sensors[2]._id],
      modelVersion: 'v1.0',
      detectionDetails: {
        lidarScore: 0.85,
        seismicScore: 0.89,
        fusionWeights: { lidar: 0.5, seismic: 0.5 },
      },
    },
    {
      zoneId: zones[1]._id, // Zone B
      riskLevel: 'critical',
      confidenceScore: 0.95,
      contributingSensors: [sensors[1]._id, sensors[4]._id],
      modelVersion: 'v1.0',
      detectionDetails: {
        lidarScore: 0.93,
        seismicScore: 0.97,
        fusionWeights: { lidar: 0.5, seismic: 0.5 },
      },
    },
    {
      zoneId: zones[2]._id, // Zone C
      riskLevel: 'moderate',
      confidenceScore: 0.72,
      contributingSensors: [sensors[0]._id],
      modelVersion: 'v1.0',
      detectionDetails: {
        lidarScore: 0.72,
        seismicScore: 0.68,
        fusionWeights: { lidar: 0.6, seismic: 0.4 },
      },
    },
    {
      zoneId: zones[3]._id, // Zone D
      riskLevel: 'low',
      confidenceScore: 0.61,
      contributingSensors: [sensors[2]._id],
      modelVersion: 'v1.0',
      detectionDetails: {
        lidarScore: 0.58,
        seismicScore: 0.64,
        fusionWeights: { lidar: 0.5, seismic: 0.5 },
      },
    },
  ];

  const createdRisks = await RiskAssessment.insertMany(risks);
  console.log('✅ Risk assessments seeded');
  return createdRisks;
};

// ─── Seed Alerts (MongoDB) ───────────────────────────────────────────────────
const seedAlerts = async (zones, risks) => {
  console.log('📝 Seeding alerts...');

  const miners = await User.findAll({ where: { role: 'miner' } });
  
  if (miners.length < 2) {
    console.log('⚠️  Not enough miners found, skipping alert seed');
    return;
  }

  const miner1Id = String(miners[0].id); // 👈 store as string
  const miner2Id = String(miners[1].id); // 👈 store as string

  console.log(`🔗 Linking alerts to miners: ${miner1Id}, ${miner2Id}`);

  const alerts = [
    {
      triggeredByAssessmentId: risks[1]._id, // Critical risk in Zone B
      alertLevel: 'critical',
      affectedZoneIds: [zones[1]._id],
      targetUserIds: [miner1Id, miner2Id], // Both miners
      alertMessage:
        'Critical rockfall risk detected in Zone B - East Slope. Evacuate immediately and contact supervisor.',
      generatedAt: new Date(),
      acknowledgments: [],
      deliveryStatus: {
        websocket: [miner1Id, miner2Id],
        email: [],
        failed: [],
      },
    },
    {
      triggeredByAssessmentId: risks[0]._id, // High risk in Zone A
      alertLevel: 'danger',
      affectedZoneIds: [zones[0]._id],
      targetUserIds: [miner1Id],
      alertMessage:
        'High seismic activity detected near Zone A - North Face. Exercise extreme caution and avoid the area if possible.',
      generatedAt: new Date(Date.now() - 900000), // 15 min ago
      acknowledgments: [],
      deliveryStatus: {
        websocket: [miner1Id],
        email: [],
        failed: [],
      },
    },
    {
      triggeredByAssessmentId: risks[2]._id, // Moderate risk in Zone C
      alertLevel: 'warning',
      affectedZoneIds: [zones[2]._id],
      targetUserIds: [1, 2],
      alertMessage:
        'Moderate risk increase detected in Zone C transport route. Monitor conditions and report any unusual activity.',
      generatedAt: new Date(Date.now() - 2700000), // 45 min ago
      acknowledgments: [
        {
          userId: 1,
          acknowledgedAt: new Date(Date.now() - 2400000), // 40 min ago
        },
      ],
      deliveryStatus: {
        websocket: [1, 2],
        email: [],
        failed: [],
      },
    },
  ];

  await Alert.insertMany(alerts);
  console.log('✅ Alerts seeded');
};

// ─── Seed Incidents (MongoDB) ────────────────────────────────────────────────
const seedIncidents = async (zones) => {
  console.log('📝 Seeding incidents...');

  const incidents = [
    {
      location: {
        type: 'Point',
        coordinates: [78.975, 20.595],
      },
      incidentType: 'rockfall',
      severity: 'high',
      description:
        'Significant rockfall event occurred on the east slope. Approximately 50 cubic meters of material dislodged. No injuries reported. Area has been cordoned off.',
      reportedBy: 1, // Arjun (miner1)
      investigationNotes:
        'Preliminary investigation suggests heavy rainfall contributed to slope instability. Geotechnical team to conduct detailed assessment.',
      resolved: false,
      createdAt: new Date(Date.now() - 86400000), // 1 day ago
    },
    {
      location: {
        type: 'Point',
        coordinates: [78.96, 20.605],
      },
      incidentType: 'near_miss',
      severity: 'moderate',
      description:
        'Small rock fragments observed falling near the transport route. Workers evacuated as a precaution. No impact to personnel or equipment.',
      reportedBy: 2, // Ravi (miner2)
      investigationNotes: 'Increased monitoring of the area recommended.',
      resolved: true,
      createdAt: new Date(Date.now() - 172800000), // 2 days ago
    },
    {
      location: {
        type: 'Point',
        coordinates: [78.955, 20.615],
      },
      incidentType: 'false_alarm',
      severity: 'low',
      description:
        'Alert was triggered by sensor malfunction. No actual rockfall detected upon physical inspection.',
      reportedBy: 1,
      investigationNotes: 'Sensor SES-002 recalibrated. Maintenance scheduled.',
      resolved: true,
      createdAt: new Date(Date.now() - 259200000), // 3 days ago
    },
  ];

  await Incident.insertMany(incidents);
  console.log('✅ Incidents seeded');
};

// ─── Seed Work Assignments (MongoDB) ─────────────────────────────────────────
const seedWorkAssignments = async (zones) => {
  console.log('📝 Seeding work assignments...');

  const now = new Date();
  const tomorrow = new Date(now.getTime() + 86400000);
  const yesterday = new Date(now.getTime() - 86400000);

  const assignments = [
    {
      assignedUserIds: [1, 2],
      zoneId: zones[0]._id, // Zone A
      scheduledStart: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0),
      scheduledEnd: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0),
      workType: 'Blasting Operations',
      requiredEquipment: ['Hard Hat', 'Safety Vest', 'Ear Protection', 'Safety Glasses'],
      status: 'in_progress',
    },
    {
      assignedUserIds: [1],
      zoneId: zones[2]._id, // Zone C
      scheduledStart: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 9, 0),
      scheduledEnd: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 14, 0),
      workType: 'Drilling',
      requiredEquipment: ['Hard Hat', 'Gloves', 'Steel Toe Boots', 'Dust Mask'],
      status: 'scheduled',
    },
    {
      assignedUserIds: [2],
      zoneId: zones[1]._id, // Zone B
      scheduledStart: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 7, 0),
      scheduledEnd: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 11, 0),
      workType: 'Surveying',
      requiredEquipment: ['Hard Hat', 'GPS Device', 'Survey Equipment'],
      status: 'scheduled',
    },
    {
      assignedUserIds: [1, 2],
      zoneId: zones[0]._id,
      scheduledStart: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 7, 0),
      scheduledEnd: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 11, 0),
      workType: 'Equipment Maintenance',
      requiredEquipment: ['Hard Hat', 'Tool Kit', 'Gloves'],
      status: 'completed',
    },
  ];

  await WorkAssignment.insertMany(assignments);
  console.log('✅ Work assignments seeded');
};

// ─── Main Seed Function ──────────────────────────────────────────────────────
const seedDatabase = async () => {
  try {
    console.log('\n🌱 Starting database seeding...\n');

    // Connect to databases
    await connectSQL();
    await connectMongoDB();

    // Clear existing data - Order matters due to foreign keys!
    console.log('🧹 Clearing existing data...');
    
    // Clear SQL data - delete sessions first, then users
    await UserSession.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });
    
    // Clear MongoDB data
    await Zone.deleteMany({});
    await Sensor.deleteMany({});
    await RiskAssessment.deleteMany({});
    await Alert.deleteMany({});
    await Incident.deleteMany({});
    await WorkAssignment.deleteMany({});
    
    console.log('✅ Existing data cleared\n');

    // Seed data in order (dependencies matter)
    await seedUsers();
    const zones = await seedZones();
    const sensors = await seedSensors();
    const risks = await seedRiskAssessments(zones, sensors);
    await seedAlerts(zones, risks);
    await seedIncidents(zones);
    await seedWorkAssignments(zones);

    console.log('\n✅ Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log('   - 4 Users created (SQL)');
    console.log('   - 4 Zones created (MongoDB)');
    console.log('   - 5 Sensors created (MongoDB)');
    console.log('   - 4 Risk Assessments created (MongoDB)');
    console.log('   - 3 Alerts created (MongoDB)');
    console.log('   - 3 Incidents created (MongoDB)');
    console.log('   - 4 Work Assignments created (MongoDB)');
    console.log('\n🔑 Test Credentials:');
    console.log('   Miner:   username: miner1   | password: miner123');
    console.log('   Planner: username: planner1 | password: planner123');
    console.log('   Admin:   username: admin1   | password: admin123\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();