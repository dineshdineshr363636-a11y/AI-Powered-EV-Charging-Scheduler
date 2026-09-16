const mongoose = require('mongoose');

let mongoMemoryServer = null;

const connectDB = async () => {
  const connUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ev_scheduler';

  try {
    // Attempt local or configured MongoDB connection
    const conn = await mongoose.connect(connUri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.warn(`[MongoDB Notice] Could not connect to '${connUri}': ${error.message}`);
    console.log('[MongoDB] Automatically spinning up embedded In-Memory MongoDB Server for frictionless execution...');

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoMemoryServer = await MongoMemoryServer.create();
      const memUri = mongoMemoryServer.getUri();
      
      const conn = await mongoose.connect(memUri);
      console.log(`[MongoDB] Connected to Embedded MongoDB Server at: ${memUri}`);

      // Auto-seed database since in-memory is fresh
      console.log('[MongoDB] Auto-seeding initial stations, users, and ports...');
      const seedDatabase = require('../seeds/seed');
      // Run seed asynchronously in background without process.exit
      const User = require('../models/User');
      const count = await User.countDocuments();
      if (count === 0) {
        // Run seed inline safely
        await seedDatabaseSafe();
      }

      return conn;
    } catch (memErr) {
      console.error('[MongoDB Fatal Error] Could not start in-memory server:', memErr.message);
    }
  }
};

// Safe seeder for embedded memory database that doesn't call process.exit(0)
async function seedDatabaseSafe() {
  try {
    const bcrypt = require('bcryptjs');
    const User = require('../models/User');
    const Vehicle = require('../models/Vehicle');
    const Station = require('../models/Station');
    const ChargingPort = require('../models/ChargingPort');
    const Slot = require('../models/Slot');
    const Booking = require('../models/Booking');
    const Payment = require('../models/Payment');

    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    await User.create({
      name: 'System Administrator',
      email: 'admin@evscheduler.com',
      password: adminPassword,
      phone: '+91 98765 00001',
      role: 'admin',
      isVerified: true
    });

    const userPassword = await bcrypt.hash('User@123', salt);
    const demoUser = await User.create({
      name: 'Aarav Sharma',
      email: 'user1@evscheduler.com',
      password: userPassword,
      phone: '+91 98765 10001',
      role: 'user',
      isVerified: true
    });

    await Vehicle.create({
      userId: demoUser._id,
      vehicleNumber: 'KA-01-EV-2024',
      vehicleModel: 'Tata Nexon EV Max',
      batteryCapacity: 40.5,
      currentBatteryPercentage: 45,
      chargingType: 'CCS2',
      isDefault: true
    });

    // Seed 10 Indian Stations
    const stations = [
      { name: 'Tata Power EZ Charge - Indiranagar', address: '100 Feet Rd, Indiranagar, Bengaluru', latitude: 12.9719, longitude: 77.6412, pricing: 14.5, totalPorts: 8, availablePorts: 6 },
      { name: 'Zeon Charging Hub - Koramangala', address: '80 Feet Rd, Koramangala, Bengaluru', latitude: 12.9352, longitude: 77.6245, pricing: 15.0, totalPorts: 6, availablePorts: 4 },
      { name: 'Jio-bp pulse Mega Hub - Whitefield', address: 'ITPB Main Rd, Whitefield, Bengaluru', latitude: 12.9850, longitude: 77.7315, pricing: 13.5, totalPorts: 10, availablePorts: 8 },
      { name: 'Statiq Superfast - Electronic City', address: 'Phase 1, Electronic City, Bengaluru', latitude: 12.8452, longitude: 77.6602, pricing: 14.0, totalPorts: 8, availablePorts: 6 },
      { name: 'Ather Grid Fast Hub - HSR Layout', address: 'Sector 1, HSR Layout, Bengaluru', latitude: 12.9116, longitude: 77.6474, pricing: 12.5, totalPorts: 6, availablePorts: 5 },
      { name: 'ChargeZone Highway Hub - Nelamangala', address: 'NH 48, Nelamangala Expressway, Bengaluru', latitude: 13.0984, longitude: 77.3892, pricing: 16.0, totalPorts: 12, availablePorts: 10 },
      { name: 'Tata Power - MG Road Metro', address: 'MG Road Plaza, Bengaluru', latitude: 12.9756, longitude: 77.6066, pricing: 15.5, totalPorts: 4, availablePorts: 3 },
      { name: 'ElectreeFi Plaza - Bellandur', address: 'Outer Ring Rd, Bellandur, Bengaluru', latitude: 12.9260, longitude: 77.6762, pricing: 14.0, totalPorts: 8, availablePorts: 5 },
      { name: 'Relux Electric - Hebbal Flyover', address: 'Airport Rd, Hebbal, Bengaluru', latitude: 13.0358, longitude: 77.5970, pricing: 13.0, totalPorts: 6, availablePorts: 4 },
      { name: 'Kazam Smart - JP Nagar', address: '6th Phase, JP Nagar, Bengaluru', latitude: 12.9063, longitude: 77.5857, pricing: 12.0, totalPorts: 6, availablePorts: 5 }
    ];

    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    for (const st of stations) {
      const createdStation = await Station.create(st);
      for (let p = 1; p <= st.totalPorts; p++) {
        const isFast = p <= 4;
        const port = await ChargingPort.create({
          stationId: createdStation._id,
          portNumber: `Bay-${p}`,
          connectorType: isFast ? 'CCS2' : 'Type 2',
          chargingSpeed: isFast ? (p === 1 ? 'Ultra-Fast' : 'Fast') : 'Standard',
          powerOutput: isFast ? (p === 1 ? 120 : 60) : 22,
          status: 'AVAILABLE'
        });

        // Add slots for first 2 ports of each station
        if (p <= 2) {
          for (const d of [today, tomorrow]) {
            for (const hour of ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00']) {
              const endHour = `${String(parseInt(hour.split(':')[0]) + 1).padStart(2, '0')}:00`;
              await Slot.create({
                stationId: createdStation._id,
                portId: port._id,
                date: d,
                startTime: hour,
                endTime: endHour,
                status: 'AVAILABLE'
              }).catch(() => {});
            }
          }
        }
      }
    }

    console.log('[MongoDB] Auto-seeding completed with stations, ports, slots, and demo credentials!');
  } catch (err) {
    console.error('[MongoDB Auto-Seed Error]', err);
  }
}

module.exports = connectDB;
