const Station = require('../models/Station');
const AiPrediction = require('../models/AiPrediction');
const AIService = require('../services/aiService');
const { calculateDistance } = require('../utils/distance');

// @desc    Get ML prediction for a specific station
// @route   GET /api/ai/prediction/:stationId
// @access  Public
exports.getStationPrediction = async (req, res, next) => {
  try {
    const { stationId } = req.params;
    const { date, time } = req.query;

    const station = await Station.findById(stationId);
    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    const currentOccupancy = station.totalPorts - station.availablePorts;

    const prediction = await AIService.getPrediction({
      stationId: 1, // Normalized station numeric ID
      date: date || new Date().toISOString().split('T')[0],
      time: time || '14:00',
      currentOccupancy,
      totalPorts: station.totalPorts,
      pricePerKwh: station.pricing,
      fastRatio: 0.75
    });

    // Save prediction audit trail
    await AiPrediction.create({
      stationId: station._id,
      date: date || new Date().toISOString().split('T')[0],
      time: time || '14:00',
      predictedDemand: prediction.predicted_occupancy,
      predictedOccupancy: prediction.predicted_occupancy,
      predictedWaitingTime: prediction.predicted_waiting_time,
      congestionLevel: prediction.congestion_level,
      confidenceScore: prediction.confidence_score
    }).catch(() => {});

    res.status(200).json({
      success: true,
      stationId,
      stationName: station.name,
      data: prediction
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get quick station congestion status
// @route   GET /api/ai/congestion/:stationId
// @access  Public
exports.getStationCongestion = async (req, res, next) => {
  try {
    const { stationId } = req.params;
    const station = await Station.findById(stationId);

    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    const occupancyRate = (station.totalPorts - station.availablePorts) / Math.max(1, station.totalPorts);
    let level = 'LOW';
    if (occupancyRate > 0.8) level = 'HIGH';
    else if (occupancyRate > 0.5) level = 'MEDIUM';

    res.status(200).json({
      success: true,
      stationId,
      congestionLevel: level,
      occupancyRate: Math.round(occupancyRate * 100) / 100,
      availablePorts: station.availablePorts,
      totalPorts: station.totalPorts
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get AI-ranked smart recommendations for stations & slots
// @route   GET /api/ai/recommendations
// @access  Public
exports.getRecommendations = async (req, res, next) => {
  try {
    const {
      lat = 12.9716, // Default Bangalore city center
      lng = 77.5946,
      date,
      time = '18:00',
      battery = 25,
      connector = 'CCS2'
    } = req.query;

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const targetDate = date || new Date().toISOString().split('T')[0];

    // Fetch active stations
    const stations = await Station.find({ status: 'ACTIVE' }).limit(10);

    const stationCandidates = stations.map(st => {
      const dist = calculateDistance(userLat, userLng, st.latitude, st.longitude);
      return {
        _id: st._id,
        id: 1,
        name: st.name,
        address: st.address,
        latitude: st.latitude,
        longitude: st.longitude,
        total_ports: st.totalPorts,
        available_ports: st.availablePorts,
        pricing: st.pricing,
        distance_km: dist
      };
    });

    const aiResponse = await AIService.getRecommendations({
      userLat,
      userLng,
      preferredDate: targetDate,
      preferredTime: time,
      batteryPercentage: parseFloat(battery),
      connectorType: connector,
      stations: stationCandidates
    });

    res.status(200).json({
      success: true,
      ...aiResponse
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Direct predict endpoint
// @route   POST /api/ai/predict
// @access  Public
exports.predict = async (req, res, next) => {
  try {
    const { station_id, date, time, current_occupancy, total_ports, price_per_kwh, fast_ratio } = req.body;

    const result = await AIService.getPrediction({
      stationId: station_id,
      date,
      time,
      currentOccupancy: current_occupancy,
      totalPorts: total_ports,
      pricePerKwh: price_per_kwh,
      fastRatio: fast_ratio
    });

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get 24-hour demand curve for a station
// @route   GET /api/ai/forecast/:stationId
// @access  Public
exports.getForecast = async (req, res, next) => {
  try {
    const { stationId } = req.params;
    const forecast = await AIService.getStation24hForecast(stationId);
    res.status(200).json(forecast);
  } catch (err) {
    next(err);
  }
};
