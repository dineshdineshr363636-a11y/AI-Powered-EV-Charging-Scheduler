const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const Station = require('../models/Station');
const ChargingPort = require('../models/ChargingPort');
const Payment = require('../models/Payment');
const BookingService = require('../services/bookingService');
const EmailService = require('../services/emailService');
const { razorpay, keyId } = require('../config/razorpay');
const { broadcastSlotUpdate, sendUserNotification, broadcastAdminUpdate } = require('../config/socket');

// @desc    Reserve a charging slot & initiate booking/payment order
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res, next) => {
  try {
    const {
      stationId,
      portId,
      slotId,
      vehicleId,
      bookingDate,
      startTime,
      endTime,
      duration = 60,
      energyExpected = 25.0,
      amount
    } = req.body;

    // 1. Release any expired slots first
    await BookingService.releaseExpiredReservations();

    // 2. Validate station and port
    const station = await Station.findById(stationId);
    if (!station || station.status !== 'ACTIVE') {
      return res.status(400).json({ success: false, message: 'Charging station is currently unavailable.' });
    }

    const port = await ChargingPort.findById(portId);
    if (!port || port.status === 'OFFLINE' || port.status === 'MAINTENANCE') {
      return res.status(400).json({ success: false, message: 'Charging port is currently unavailable.' });
    }

    // 3. Atomically check and reserve the slot
    const now = new Date();
    const tenMinutesLater = new Date(now.getTime() + 10 * 60 * 1000);

    const slot = await Slot.findOneAndUpdate(
      {
        _id: slotId,
        $or: [
          { status: 'AVAILABLE' },
          { status: 'RESERVED', reservedUntil: { $lt: now } }
        ]
      },
      {
        $set: {
          status: 'RESERVED',
          reservedUntil: tenMinutesLater
        }
      },
      { new: true }
    );

    if (!slot) {
      return res.status(409).json({
        success: false,
        message: 'This charging slot is already booked or reserved by another user. Please choose another slot.'
      });
    }

    // 4. Create booking record
    const bookingReference = BookingService.generateReference();

    const booking = await Booking.create({
      bookingReference,
      userId: req.user.id,
      stationId,
      portId,
      slotId,
      vehicleId,
      bookingDate,
      startTime,
      endTime,
      duration,
      energyExpected,
      amount,
      paymentStatus: 'PENDING',
      bookingStatus: 'RESERVED'
    });

    // Update slot with bookingId
    slot.bookingId = booking._id;
    await slot.save();

    // 5. Create Razorpay order
    let razorpayOrder = null;
    try {
      if (razorpay) {
        razorpayOrder = await razorpay.orders.create({
          amount: Math.round(amount * 100), // Amount in paise
          currency: 'INR',
          receipt: `rcpt_${bookingReference}`,
          notes: {
            bookingId: booking._id.toString(),
            stationId: stationId.toString(),
            userId: req.user.id.toString()
          }
        });
      }
    } catch (rzpErr) {
      console.warn('[Razorpay API Warning] Using sandbox order fallback:', rzpErr.message);
    }

    if (!razorpayOrder) {
      // Sandbox fallback order
      razorpayOrder = {
        id: `order_sandbox_${Date.now()}`,
        entity: 'order',
        amount: Math.round(amount * 100),
        currency: 'INR',
        receipt: `rcpt_${bookingReference}`,
        status: 'created'
      };
    }

    // Create initial payment tracking entry
    await Payment.create({
      bookingId: booking._id,
      userId: req.user.id,
      razorpayOrderId: razorpayOrder.id,
      amount,
      currency: 'INR',
      status: 'CREATED',
      receiptNumber: `rcpt_${bookingReference}`
    });

    // 6. Broadcast real-time slot update
    broadcastSlotUpdate(stationId, {
      slotId: slot._id,
      status: 'RESERVED',
      portId: slot.portId
    });

    res.status(201).json({
      success: true,
      message: 'Slot temporarily reserved. Please complete payment within 10 minutes.',
      data: {
        booking,
        razorpayKey: keyId,
        order: razorpayOrder
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get booking details by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('stationId')
      .populate('portId')
      .populate('vehicleId')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Check authorization: must be user or admin
    if (booking.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking.' });
    }

    const payment = await Payment.findOne({ bookingId: booking._id });

    res.status(200).json({
      success: true,
      data: {
        ...booking.toObject(),
        payment
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Check authorization
    if (booking.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking.' });
    }

    if (booking.bookingStatus === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled.' });
    }

    if (booking.bookingStatus === 'COMPLETED') {
      return res.status(400).json({ success: false, message: 'Cannot cancel an already completed charging session.' });
    }

    booking.bookingStatus = 'CANCELLED';
    booking.cancellationReason = reason || 'User requested cancellation';
    if (booking.paymentStatus === 'PAID') {
      booking.paymentStatus = 'REFUNDED';
      booking.refundAmount = booking.amount;
    }
    await booking.save();

    // Release the slot
    if (booking.slotId) {
      await Slot.findByIdAndUpdate(booking.slotId, {
        status: 'AVAILABLE',
        bookingId: null,
        reservedUntil: null
      });

      broadcastSlotUpdate(booking.stationId, {
        slotId: booking.slotId,
        status: 'AVAILABLE',
        portId: booking.portId
      });
    }

    // Update payment record if exists
    await Payment.findOneAndUpdate(
      { bookingId: booking._id },
      { status: 'REFUNDED' }
    );

    // Notify user
    sendUserNotification(booking.userId, {
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingReference} has been cancelled successfully.`,
      type: 'BOOKING_CANCELLED'
    });

    broadcastAdminUpdate('booking_cancelled', { bookingId: booking._id });

    // Send email notification
    const user = req.user;
    EmailService.sendBookingCancellation(user, booking, reason);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully. Slot is now available.',
      data: booking
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all bookings (Admin or general query)
// @route   GET /api/bookings
// @access  Private
exports.getAllBookings = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.userId = req.user.id;
    }

    if (req.query.status) {
      query.bookingStatus = req.query.status;
    }

    const bookings = await Booking.find(query)
      .populate('stationId', 'name address latitude longitude')
      .populate('portId', 'portNumber connectorType chargingSpeed powerOutput')
      .populate('userId', 'name email phone')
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
