const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const Station = require('../models/Station');
const Notification = require('../models/Notification');
const BookingService = require('../services/bookingService');
const EmailService = require('../services/emailService');
const { verifySignature, razorpay } = require('../config/razorpay');
const { broadcastSlotUpdate, sendUserNotification, broadcastAdminUpdate } = require('../config/socket');

// @desc    Create Razorpay order for an existing booking
// @route   POST /api/payments/create-order
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.bookingStatus === 'CONFIRMED') {
      return res.status(400).json({ success: false, message: 'This booking is already paid and confirmed.' });
    }

    let order = null;
    try {
      if (razorpay) {
        order = await razorpay.orders.create({
          amount: Math.round(booking.amount * 100),
          currency: 'INR',
          receipt: `rcpt_${booking.bookingReference}`
        });
      }
    } catch (err) {
      console.warn('[Razorpay Order Fallback]', err.message);
    }

    if (!order) {
      order = {
        id: `order_sandbox_${Date.now()}`,
        entity: 'order',
        amount: Math.round(booking.amount * 100),
        currency: 'INR',
        receipt: `rcpt_${booking.bookingReference}`,
        status: 'created'
      };
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify payment and confirm booking
// @route   POST /api/payments/verify
// @access  Private
exports.verifyPayment = async (req, res, next) => {
  try {
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Verify signature
    const isValid = verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      // Payment verification failed
      await Payment.findOneAndUpdate(
        { bookingId },
        { status: 'FAILED' }
      );
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Invalid transaction signature.'
      });
    }

    // Confirm booking
    booking.paymentStatus = 'PAID';
    booking.bookingStatus = 'CONFIRMED';
    const qrCode = await BookingService.generateQRCodeData(booking);
    booking.qrCodeData = qrCode;
    await booking.save();

    // Lock slot permanently for this booking
    await Slot.findByIdAndUpdate(booking.slotId, {
      status: 'BOOKED',
      reservedUntil: null
    });

    // Update payment record
    await Payment.findOneAndUpdate(
      { bookingId },
      {
        razorpayPaymentId: razorpayPaymentId || `pay_${Date.now()}`,
        razorpaySignature: razorpaySignature || 'verified',
        status: 'PAID',
        paymentDate: new Date()
      },
      { upsert: true }
    );

    // Broadcast real-time slot update
    broadcastSlotUpdate(booking.stationId, {
      slotId: booking.slotId,
      status: 'BOOKED',
      portId: booking.portId
    });

    // Create In-App Notification
    const notification = await Notification.create({
      userId: req.user.id,
      title: 'Booking Confirmed!',
      message: `Your booking for slot ${booking.startTime} - ${booking.endTime} (${booking.bookingReference}) is confirmed.`,
      type: 'BOOKING_CONFIRMED',
      data: { bookingId: booking._id }
    });

    sendUserNotification(req.user.id, notification);
    broadcastAdminUpdate('booking_confirmed', { booking, amount: booking.amount });

    // Send confirmation email
    const station = await Station.findById(booking.stationId);
    EmailService.sendBookingConfirmation(req.user, booking, station);

    res.status(200).json({
      success: true,
      message: 'Payment verified and booking confirmed successfully!',
      data: booking
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .populate({
        path: 'bookingId',
        populate: { path: 'stationId', select: 'name address' }
      })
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
