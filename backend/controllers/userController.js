const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const vehicles = await Vehicle.find({ userId: req.user.id });

    res.status(200).json({
      success: true,
      data: {
        ...user.toObject(),
        vehicles
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, profileImage } = req.body;
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (profileImage) user.profileImage = profileImage;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user password
// @route   PUT /api/users/password
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect current password.'
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully!'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user bookings
// @route   GET /api/users/bookings
// @access  Private
exports.getUserBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate('stationId', 'name address latitude longitude pricing images')
      .populate('portId', 'portNumber connectorType chargingSpeed powerOutput')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user payments
// @route   GET /api/users/payments
// @access  Private
exports.getUserPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .populate('bookingId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add or update vehicle
// @route   POST /api/users/vehicles
// @access  Private
exports.addVehicle = async (req, res, next) => {
  try {
    const { vehicleNumber, vehicleModel, batteryCapacity, currentBatteryPercentage, chargingType } = req.body;

    // Reset default if this will be default
    await Vehicle.updateMany({ userId: req.user.id }, { isDefault: false });

    const vehicle = await Vehicle.create({
      userId: req.user.id,
      vehicleNumber,
      vehicleModel,
      batteryCapacity: batteryCapacity || 40,
      currentBatteryPercentage: currentBatteryPercentage || 50,
      chargingType: chargingType || 'CCS2',
      isDefault: true
    });

    res.status(201).json({
      success: true,
      message: 'Vehicle added successfully',
      data: vehicle
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user vehicles
// @route   GET /api/users/vehicles
// @access  Private
exports.getVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ userId: req.user.id });
    res.status(200).json({
      success: true,
      data: vehicles
    });
  } catch (err) {
    next(err);
  }
};
