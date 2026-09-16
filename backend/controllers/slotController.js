const Slot = require('../models/Slot');
const ChargingPort = require('../models/ChargingPort');
const BookingService = require('../services/bookingService');

// Helper to auto-generate hourly slots for all ports in a station on a given date
const ensureSlotsForDate = async (stationId, date) => {
  const ports = await ChargingPort.find({ stationId, status: { $ne: 'OFFLINE' } });
  if (ports.length === 0) return [];

  // Standard hours: 06:00 to 22:00
  const hours = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00'
  ];

  for (const port of ports) {
    for (let i = 0; i < hours.length - 1; i++) {
      const startTime = hours[i];
      const endTime = hours[i + 1];

      // Check if slot already exists
      const existing = await Slot.findOne({
        portId: port._id,
        date,
        startTime
      });

      if (!existing) {
        // Create standard available slot
        await Slot.create({
          stationId,
          portId: port._id,
          date,
          startTime,
          endTime,
          status: 'AVAILABLE'
        }).catch(() => {}); // Catch rare concurrent unique key duplicate
      }
    }
  }

  // Release any expired reservations
  await BookingService.releaseExpiredReservations();

  return await Slot.find({ stationId, date }).populate('portId');
};

// @desc    Get slots for a station on a specific date
// @route   GET /api/stations/:stationId/slots
// @access  Public
exports.getStationSlots = async (req, res, next) => {
  try {
    const { stationId } = req.params;
    const date = req.query.date || new Date().toISOString().split('T')[0];

    const slots = await ensureSlotsForDate(stationId, date);

    res.status(200).json({
      success: true,
      stationId,
      date,
      count: slots.length,
      data: slots
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get slots for a specific port
// @route   GET /api/ports/:portId/slots
// @access  Public
exports.getPortSlots = async (req, res, next) => {
  try {
    const { portId } = req.params;
    const date = req.query.date || new Date().toISOString().split('T')[0];

    await BookingService.releaseExpiredReservations();

    const slots = await Slot.find({ portId, date }).sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      portId,
      date,
      count: slots.length,
      data: slots
    });
  } catch (err) {
    next(err);
  }
};
