const ChargingPort = require('../models/ChargingPort');
const Station = require('../models/Station');
const { broadcastStationUpdate } = require('../config/socket');

// @desc    Get ports for a station
// @route   GET /api/stations/:stationId/ports
// @access  Public
exports.getStationPorts = async (req, res, next) => {
  try {
    const ports = await ChargingPort.find({ stationId: req.params.stationId });
    res.status(200).json({
      success: true,
      count: ports.length,
      data: ports
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add port to a station
// @route   POST /api/stations/:stationId/ports
// @access  Private (Admin)
exports.addPort = async (req, res, next) => {
  try {
    const { stationId } = req.params;
    const { portNumber, connectorType, chargingSpeed, powerOutput, status } = req.body;

    const station = await Station.findById(stationId);
    if (!station) {
      return res.status(404).json({ success: false, message: 'Station not found.' });
    }

    const port = await ChargingPort.create({
      stationId,
      portNumber: portNumber || `Port-${station.totalPorts + 1}`,
      connectorType: connectorType || 'CCS2',
      chargingSpeed: chargingSpeed || 'Fast',
      powerOutput: powerOutput || 60,
      status: status || 'AVAILABLE'
    });

    station.totalPorts += 1;
    if (port.status === 'AVAILABLE') {
      station.availablePorts += 1;
    }
    await station.save();

    broadcastStationUpdate(station._id, { action: 'PORT_ADDED', port });

    res.status(201).json({
      success: true,
      message: 'Charging port added successfully.',
      data: port
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update port
// @route   PUT /api/ports/:id
// @access  Private (Admin)
exports.updatePort = async (req, res, next) => {
  try {
    let port = await ChargingPort.findById(req.params.id);
    if (!port) {
      return res.status(404).json({ success: false, message: 'Charging port not found.' });
    }

    port = await ChargingPort.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Recalculate station available ports
    const availableCount = await ChargingPort.countDocuments({
      stationId: port.stationId,
      status: 'AVAILABLE'
    });
    await Station.findByIdAndUpdate(port.stationId, { availablePorts: availableCount });

    res.status(200).json({
      success: true,
      message: 'Port updated successfully.',
      data: port
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete port
// @route   DELETE /api/ports/:id
// @access  Private (Admin)
exports.deletePort = async (req, res, next) => {
  try {
    const port = await ChargingPort.findById(req.params.id);
    if (!port) {
      return res.status(404).json({ success: false, message: 'Port not found.' });
    }

    const stationId = port.stationId;
    await ChargingPort.findByIdAndDelete(req.params.id);

    const remainingPorts = await ChargingPort.find({ stationId });
    const availCount = remainingPorts.filter(p => p.status === 'AVAILABLE').length;

    await Station.findByIdAndUpdate(stationId, {
      totalPorts: remainingPorts.length,
      availablePorts: availCount
    });

    res.status(200).json({
      success: true,
      message: 'Port deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};
