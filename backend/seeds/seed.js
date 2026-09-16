require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Station = require('../models/Station');
const ChargingPort = require('../models/ChargingPort');
const Slot = require('../models/Slot');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ev_scheduler';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('[Seeder] Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Vehicle.deleteMany({});
    await Station.deleteMany({});
    await ChargingPort.deleteMany({});
    await Slot.deleteMany({});
    await Booking.deleteMany({});
    await Payment.deleteMany({});
    await Review.deleteMany({});
    await Notification.deleteMany({});
    console.log('[Seeder] Cleared existing collections.');

    // 1. Create Admin
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@evscheduler.com',
      password: adminPassword,
      phone: '+91 98765 00001',
      role: 'admin',
      isVerified: true
    });

    // 2. Create 20 Realistic Users
    const userNames = [
      'Aarav Sharma', 'Priya Patel', 'Rohan Iyer', 'Ananya Deshmukh',
      'Vikram Malhotra', 'Sneha Nair', 'Aditya Verma', 'Meera Joshi',
      'Karthik Reddy', 'Pooja Gupta', 'Rahul Mehta', 'Divya Rao',
      'Arjun Das', 'Kavita Sundaram', 'Siddharth Jain', 'Ritu Choudhury',
      'Nikhil Kulkarni', 'Tanvi Singhania', 'Gaurav Bhatia', 'Deepika Menon'
    ];

    const evModels = [
      { model: 'Tata Nexon EV Max', capacity: 40.5, conn: 'CCS2' },
      { model: 'Tata Punch EV', capacity: 35.0, conn: 'CCS2' },
      { model: 'MG ZS EV', capacity: 50.3, conn: 'CCS2' },
      { model: 'Mahindra XUV400', capacity: 39.4, conn: 'CCS2' },
      { model: 'Hyundai Ioniq 5', capacity: 72.6, conn: 'CCS2' },
      { model: 'BYD Atto 3', capacity: 60.48, conn: 'CCS2' },
      { model: 'Kia EV6', capacity: 77.4, conn: 'CCS2' },
      { model: 'Ather 450X', capacity: 3.7, conn: 'Type 2' }
    ];

    const users = [];
    const defaultPassword = await bcrypt.hash('User@123', salt);

    for (let i = 0; i < userNames.length; i++) {
      const email = `user${i + 1}@evscheduler.com`;
      const user = await User.create({
        name: userNames[i],
        email,
        password: defaultPassword,
        phone: `+91 98765 ${String(10000 + i).slice(1)}`,
        role: 'user',
        isVerified: true,
        profileImage: `https://images.unsplash.com/photo-${1535713875002 + i * 100}?auto=format&fit=crop&w=400&q=80`
      });

      const chosenEV = evModels[i % evModels.length];
      await Vehicle.create({
        userId: user._id,
        vehicleNumber: `KA-0${(i % 5) + 1}-EV-${2020 + i}`,
        vehicleModel: chosenEV.model,
        batteryCapacity: chosenEV.capacity,
        currentBatteryPercentage: Math.floor(20 + Math.random() * 55),
        chargingType: chosenEV.conn,
        isDefault: true
      });

      users.push(user);
    }
    console.log(`[Seeder] Created 1 Admin and ${users.length} Users with EV Profiles.`);

    // 3. Create 10 Indian Charging Stations (Bangalore & surrounding tech hubs)
    const stationData = [
      {
        name: 'Tata Power EZ Charge - Indiranagar',
        description: 'High-speed DC charging bay located near 100 Feet Road, 24/7 sheltered facility with lounge.',
        address: '100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
        city: 'Bengaluru',
        latitude: 12.9719,
        longitude: 77.6412,
        pricing: 14.5,
        rating: 4.8,
        totalRatings: 142,
        amenities: ['24/7 Lounge', 'Restroom', 'Free WiFi', 'Coffee Shop'],
        images: [
          'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1558441719-813c92823075?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'Zeon Charging Hub - Koramangala',
        description: 'Superfast 120kW multi-gun CCS2 station next to Nexus Mall.',
        address: '80 Feet Rd, 7th Block, Koramangala, Bengaluru, Karnataka 560095',
        city: 'Bengaluru',
        latitude: 12.9352,
        longitude: 77.6245,
        pricing: 15.0,
        rating: 4.7,
        totalRatings: 98,
        amenities: ['Mall Parking', 'Restroom', 'Food Court'],
        images: [
          'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'Jio-bp pulse Mega Hub - Whitefield',
        description: 'Massive 10-port charging depot with hyperchargers for rapid turnaround.',
        address: 'ITPB Main Rd, Whitefield, Bengaluru, Karnataka 560066',
        city: 'Bengaluru',
        latitude: 12.9850,
        longitude: 77.7315,
        pricing: 13.5,
        rating: 4.6,
        totalRatings: 215,
        amenities: ['Wild Bean Cafe', 'Car Wash Bay', 'Restroom', 'Security Guard'],
        images: [
          'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'Statiq Superfast - Electronic City Phase 1',
        description: 'Strategically located near Infosys gate, supporting high peak corporate demand.',
        address: 'Velankani Tech Park, Electronics City Phase 1, Bengaluru, Karnataka 560100',
        city: 'Bengaluru',
        latitude: 12.8452,
        longitude: 77.6602,
        pricing: 14.0,
        rating: 4.5,
        totalRatings: 84,
        amenities: ['Tech Park Access', 'Covered Canopy', 'EV Air Pump'],
        images: [
          'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'Ather Grid Fast Hub - HSR Layout',
        description: 'Compact urban charging station specialized for 2-wheelers and 4-wheelers.',
        address: '27th Main Rd, Sector 1, HSR Layout, Bengaluru, Karnataka 560102',
        city: 'Bengaluru',
        latitude: 12.9116,
        longitude: 77.6474,
        pricing: 12.5,
        rating: 4.9,
        totalRatings: 176,
        amenities: ['Cafe Nearby', 'Quick Service Bay'],
        images: [
          'https://images.unsplash.com/photo-1558441719-813c92823075?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'ChargeZone Highway Hub - Nelamangala Expressway',
        description: 'Prime highway charging stop on Bangalore-Mumbai NH48 corridor.',
        address: 'NH 48, Nelamangala Town, Bengaluru Rural, Karnataka 562123',
        city: 'Bengaluru Rural',
        latitude: 13.0984,
        longitude: 77.3892,
        pricing: 16.0,
        rating: 4.8,
        totalRatings: 310,
        amenities: ['Highway Dhabas', 'Washrooms', 'Convenience Store', 'Child Play Area'],
        images: [
          'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'Tata Power - MG Road Metro Plaza',
        description: 'Central business district station with fast charging access.',
        address: 'MG Road, Shivaji Nagar, Bengaluru, Karnataka 560001',
        city: 'Bengaluru',
        latitude: 12.9756,
        longitude: 77.6066,
        pricing: 15.5,
        rating: 4.4,
        totalRatings: 67,
        amenities: ['Metro Station Access', 'Shaded Bay'],
        images: [
          'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'ElectreeFi Plaza - Bellandur Outer Ring Road',
        description: 'High traffic corridor hub serving RMZ Ecospace and surrounding tech parks.',
        address: 'Outer Ring Rd, Bellandur, Bengaluru, Karnataka 560103',
        city: 'Bengaluru',
        latitude: 12.9260,
        longitude: 77.6762,
        pricing: 14.0,
        rating: 4.5,
        totalRatings: 122,
        amenities: ['Security', 'E-Commerce Locker Bay', 'Restroom'],
        images: [
          'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'Relux Electric Station - Hebbal Flyover',
        description: 'North Bangalore gateway station en route to Kempegowda International Airport.',
        address: 'Airport Rd, Hebbal, Bengaluru, Karnataka 560024',
        city: 'Bengaluru',
        latitude: 13.0358,
        longitude: 77.5970,
        pricing: 13.0,
        rating: 4.6,
        totalRatings: 189,
        amenities: ['Airport Corridor Stop', '24/7 Security', 'Coffee Kiosk'],
        images: [
          'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80'
        ]
      },
      {
        name: 'Kazam Smart Station - JP Nagar 6th Phase',
        description: 'Community charging hub with AC and DC charging facilities.',
        address: 'Ring Rd, 6th Phase, J. P. Nagar, Bengaluru, Karnataka 560078',
        city: 'Bengaluru',
        latitude: 12.9063,
        longitude: 77.5857,
        pricing: 12.0,
        rating: 4.7,
        totalRatings: 73,
        amenities: ['Residential Area Access', 'Convenience Store'],
        images: [
          'https://images.unsplash.com/photo-1558441719-813c92823075?auto=format&fit=crop&w=800&q=80'
        ]
      }
    ];

    const createdStations = [];
    const allPorts = [];

    for (const data of stationData) {
      const station = await Station.create(data);
      createdStations.push(station);

      // Create 4 to 8 charging ports per station
      const portCount = Math.floor(4 + Math.random() * 5);
      const stationPorts = [];

      for (let p = 1; p <= portCount; p++) {
        const isFast = p <= Math.ceil(portCount * 0.7);
        const connector = isFast ? 'CCS2' : (p % 2 === 0 ? 'Type 2' : 'CHAdeMO');
        const speed = isFast ? (p === 1 ? 'Ultra-Fast' : 'Fast') : 'Standard';
        const power = speed === 'Ultra-Fast' ? 120 : (speed === 'Fast' ? 60 : 22);

        const port = await ChargingPort.create({
          stationId: station._id,
          portNumber: `Bay-${p}`,
          connectorType: connector,
          chargingSpeed: speed,
          powerOutput: power,
          status: 'AVAILABLE'
        });

        stationPorts.push(port);
        allPorts.push(port);
      }

      station.totalPorts = stationPorts.length;
      station.availablePorts = stationPorts.length;
      await station.save();
    }
    console.log(`[Seeder] Created 10 Charging Stations with ${allPorts.length} total ports.`);

    // 4. Create Slots for Today and Tomorrow
    const today = new Date().toISOString().split('T')[0];
    const tomorrowDate = new Date(Date.now() + 86400000);
    const tomorrow = tomorrowDate.toISOString().split('T')[0];

    const timeSlots = [
      { start: '08:00', end: '09:00' },
      { start: '09:00', end: '10:00' },
      { start: '10:00', end: '11:00' },
      { start: '11:00', end: '12:00' },
      { start: '14:00', end: '15:00' },
      { start: '16:00', end: '17:00' },
      { start: '18:00', end: '19:00' },
      { start: '19:00', end: '20:00' }
    ];

    let createdSlots = [];
    for (const port of allPorts.slice(0, 25)) { // Create slots for first 25 ports to keep seed snappy
      for (const d of [today, tomorrow]) {
        for (const slot of timeSlots) {
          const s = await Slot.create({
            stationId: port.stationId,
            portId: port._id,
            date: d,
            startTime: slot.start,
            endTime: slot.end,
            status: 'AVAILABLE'
          });
          createdSlots.push(s);
        }
      }
    }
    console.log(`[Seeder] Created ${createdSlots.length} time slots for today and tomorrow.`);

    // 5. Create Sample Confirmed & Completed Bookings
    const sampleBookingsCount = 8;
    for (let b = 0; b < sampleBookingsCount; b++) {
      const slot = createdSlots[b];
      const user = users[b % users.length];
      const station = createdStations.find(st => st._id.toString() === slot.stationId.toString());

      slot.status = 'BOOKED';
      await slot.save();

      const ref = `EV-BK-${100000 + b}`;
      const amount = Math.round((station.pricing || 14.5) * 25);

      const booking = await Booking.create({
        bookingReference: ref,
        userId: user._id,
        stationId: station._id,
        portId: slot.portId,
        slotId: slot._id,
        bookingDate: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        duration: 60,
        energyExpected: 25.0,
        amount,
        paymentStatus: 'PAID',
        bookingStatus: b < 4 ? 'CONFIRMED' : 'COMPLETED',
        qrCodeData: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${ref}`
      });

      slot.bookingId = booking._id;
      await slot.save();

      await Payment.create({
        bookingId: booking._id,
        userId: user._id,
        razorpayOrderId: `order_seed_${b}`,
        razorpayPaymentId: `pay_seed_${b}`,
        razorpaySignature: 'mock_sig_verified',
        amount,
        currency: 'INR',
        status: 'PAID',
        receiptNumber: `rcpt_${ref}`
      });

      // Sample reviews
      if (b >= 4) {
        await Review.create({
          userId: user._id,
          stationId: station._id,
          bookingId: booking._id,
          rating: 5,
          comment: 'Outstanding experience! Seamless booking and very fast charging speed.'
        });
      }

      // Sample notifications
      await Notification.create({
        userId: user._id,
        title: 'Booking Confirmed',
        message: `Slot ${slot.startTime} at ${station.name} is confirmed.`,
        type: 'BOOKING_CONFIRMED'
      });
    }

    console.log('[Seeder] Created sample Bookings, Payments, Reviews, and Notifications.');
    console.log('====================================================');
    console.log('✅ SEED COMPLETED SUCCESSFULLY!');
    console.log('Demo Admin Credentials: admin@evscheduler.com / Admin@123');
    console.log('Demo User Credentials:  user1@evscheduler.com / User@123');
    console.log('====================================================');

    process.exit(0);
  } catch (err) {
    console.error('[Seeder Error]', err);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
