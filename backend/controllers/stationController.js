const Station = require('../models/Station');
const ChargingPort = require('../models/ChargingPort');
const Review = require('../models/Review');
const { calculateDistance } = require('../utils/distance');
const { broadcastStationUpdate } = require('../config/socket');

// @desc    Get all charging stations with filtering & search
// @route   GET /api/stations
// @access  Public
exports.getStations = async (req, res, next) => {
  try {
    const { search, city, status, minRating, maxPrice, connectorType, speed, sort } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } }
      ];
    }

    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    if (status) {
      query.status = status;
    }

    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }

    if (maxPrice) {
      query.pricing = { $lte: Number(maxPrice) };
    }

    let stations = await Station.find(query).populate('ports');

    // Filter by port connectorType or speed if requested
    if (connectorType || speed) {
      stations = stations.filter(st => {
        if (!st.ports || st.ports.length === 0) return true;
        return st.ports.some(p => {
          const matchConn = !connectorType || p.connectorType === connectorType;
          const matchSpeed = !speed || p.chargingSpeed === speed;
          return matchConn && matchSpeed;
        });
      });
    }

    // Sorting
    if (sort === 'rating') {
      stations.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'price_low') {
      stations.sort((a, b) => a.pricing - b.pricing);
    } else if (sort === 'price_high') {
      stations.sort((a, b) => b.pricing - a.pricing);
    } else if (sort === 'availability') {
      stations.sort((a, b) => b.availablePorts - a.availablePorts);
    }

    res.status(200).json({
      success: true,
      count: stations.length,
      data: stations
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get nearby charging stations based on user coordinates
// @route   GET /api/stations/nearby
// @access  Public
exports.getNearbyStations = async (req, res, next) => {
  try {
    const { lat, lng, radius = 50 } = req.query; // Radius in km

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user coordinates (lat, lng).'
      });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const radiusKm = parseFloat(radius);

    const allStations = await Station.find({ status: 'ACTIVE' }).populate('ports');

    let nearby = allStations
      .map((station) => {
        const dist = calculateDistance(userLat, userLng, station.latitude, station.longitude);
        const travelTimeMin = Math.round(dist * 2.5 + 2); // Est travel time based on avg urban speed
        return {
          ...station.toObject(),
          distance_km: dist,
          estimated_travel_time_min: travelTimeMin
        };
      })
      .filter((station) => station.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);

    // If no stations exist within radius, automatically generate realistic stations around user's location
    if (nearby.length === 0) {
      console.log(`[Station Controller] No stations found within ${radiusKm}km of [${userLat}, ${userLng}]. Auto-generating nearby stations...`);
      const generated = await generateNearbyStationsHelper(userLat, userLng, 'Local Hub');
      nearby = generated.map((station) => {
        const dist = calculateDistance(userLat, userLng, station.latitude, station.longitude);
        return {
          ...station.toObject(),
          distance_km: dist,
          estimated_travel_time_min: Math.round(dist * 2.5 + 2)
        };
      }).sort((a, b) => a.distance_km - b.distance_km);
    }

    res.status(200).json({
      success: true,
      count: nearby.length,
      user_location: { latitude: userLat, longitude: userLng },
      data: nearby
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Helper to generate 4-5 realistic charging stations around given GPS coordinates
 */
async function generateNearbyStationsHelper(userLat, userLng, areaLabel = 'Area') {
  const Slot = require('../models/Slot');
  const templates = [
    {
      namePrefix: 'Tata Power EZ Charge',
      suffix: 'Express Hub',
      offsetLat: 0.009,
      offsetLng: 0.008,
      pricing: 14.5,
      rating: 4.8,
      totalPorts: 8,
      image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80'
    },
    {
      namePrefix: 'Jio-bp pulse',
      suffix: 'Fast Charging Depot',
      offsetLat: -0.012,
      offsetLng: 0.015,
      pricing: 13.8,
      rating: 4.7,
      totalPorts: 8,
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
    },
    {
      namePrefix: 'Zeon Charging Hub',
      suffix: 'Ultra-Fast Bay',
      offsetLat: 0.018,
      offsetLng: -0.011,
      pricing: 15.0,
      rating: 4.9,
      totalPorts: 6,
      image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80'
    },
    {
      namePrefix: 'Statiq Superfast',
      suffix: 'Express Station',
      offsetLat: -0.021,
      offsetLng: -0.018,
      pricing: 14.0,
      rating: 4.6,
      totalPorts: 6,
      image: 'https://images.unsplash.com/photo-1558441719-813c92823075?auto=format&fit=crop&w=800&q=80'
    },
    {
      namePrefix: 'ChargeZone Highway Hub',
      suffix: 'Multi-EV Hub',
      offsetLat: 0.027,
      offsetLng: 0.022,
      pricing: 15.5,
      rating: 4.7,
      totalPorts: 8,
      image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80'
    }
  ];

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const createdList = [];

  for (const t of templates) {
    const stLat = Math.round((userLat + t.offsetLat) * 10000) / 10000;
    const stLng = Math.round((userLng + t.offsetLng) * 10000) / 10000;

    const station = await Station.create({
      name: `${t.namePrefix} - ${areaLabel} ${t.suffix}`,
      description: `High-speed EV charging facility located nearby with 24/7 sheltered bay, lounge, and cafe.`,
      address: `Near Main Road, ${areaLabel} (${stLat}, ${stLng})`,
      city: areaLabel || 'Nearby Area',
      latitude: stLat,
      longitude: stLng,
      pricing: t.pricing,
      rating: t.rating,
      totalRatings: Math.floor(40 + Math.random() * 80),
      totalPorts: t.totalPorts,
      availablePorts: t.totalPorts - 1,
      images: [t.image],
      amenities: ['24/7 Restroom', 'Free WiFi', 'Cafe', 'Air Pump'],
      status: 'ACTIVE'
    });

    // Create ports and slots for this station
    for (let p = 1; p <= t.totalPorts; p++) {
      const isUltra = p === 1;
      const isFast = p <= Math.ceil(t.totalPorts * 0.7);
      const port = await ChargingPort.create({
        stationId: station._id,
        portNumber: `Bay-${p}`,
        connectorType: isFast ? 'CCS2' : (p % 2 === 0 ? 'Type 2' : 'CHAdeMO'),
        chargingSpeed: isUltra ? 'Ultra-Fast' : isFast ? 'Fast' : 'Standard',
        powerOutput: isUltra ? 120 : isFast ? 60 : 22,
        status: p === t.totalPorts ? 'IN_USE' : 'AVAILABLE'
      });

      // Generate slots for each port
      for (const d of [today, tomorrow]) {
        for (const hour of ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']) {
          const nextH = `${String(parseInt(hour.split(':')[0]) + 1).padStart(2, '0')}:00`;
          await Slot.create({
            stationId: station._id,
            portId: port._id,
            date: d,
            startTime: hour,
            endTime: nextH,
            status: (p === t.totalPorts && hour === '18:00') ? 'BOOKED' : 'AVAILABLE'
          }).catch(() => {});
        }
      }
    }

    const populated = await Station.findById(station._id).populate('ports');
    broadcastStationUpdate(station._id, { action: 'CREATED', station: populated });
    createdList.push(populated);
  }

  return createdList;
}

// @desc    Explicitly generate charging stations around given GPS coordinates
// @route   POST /api/stations/create-nearby
// @access  Public
exports.createNearbyStations = async (req, res, next) => {
  try {
    const { latitude, longitude, locationName = 'My Location' } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid latitude and longitude coordinates.'
      });
    }

    const userLat = parseFloat(latitude);
    const userLng = parseFloat(longitude);

    const stations = await generateNearbyStationsHelper(userLat, userLng, locationName);

    res.status(201).json({
      success: true,
      message: `Successfully created ${stations.length} charging stations near your location!`,
      count: stations.length,
      data: stations
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single station by ID
// @route   GET /api/stations/:id
// @access  Public
exports.getStationById = async (req, res, next) => {
  try {
    const station = await Station.findById(req.params.id).populate('ports');

    if (!station) {
      return res.status(404).json({
        success: false,
        message: 'Charging station not found.'
      });
    }

    const reviews = await Review.find({ stationId: station._id })
      .populate('userId', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        ...station.toObject(),
        reviews
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new station
// @route   POST /api/stations
// @access  Private (Admin)
exports.createStation = async (req, res, next) => {
  try {
    const station = await Station.create(req.body);
    broadcastStationUpdate(station._id, { action: 'CREATED', station });

    res.status(201).json({
      success: true,
      message: 'Charging station created successfully.',
      data: station
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update station
// @route   PUT /api/stations/:id
// @access  Private (Admin)
exports.updateStation = async (req, res, next) => {
  try {
    let station = await Station.findById(req.params.id);
    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    station = await Station.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('ports');

    broadcastStationUpdate(station._id, { action: 'UPDATED', station });

    res.status(200).json({
      success: true,
      message: 'Station updated successfully.',
      data: station
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete station
// @route   DELETE /api/stations/:id
// @access  Private (Admin)
exports.deleteStation = async (req, res, next) => {
  try {
    const station = await Station.findById(req.params.id);
    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    await ChargingPort.deleteMany({ stationId: station._id });
    await Station.findByIdAndDelete(req.params.id);

    broadcastStationUpdate(station._id, { action: 'DELETED', stationId: station._id });

    res.status(200).json({
      success: true,
      message: 'Station and associated ports removed successfully.'
    });
  } catch (err) {
    next(err);
  }
};
