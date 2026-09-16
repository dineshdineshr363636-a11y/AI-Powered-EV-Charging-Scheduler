const Slot = require('../models/Slot');
const Booking = require('../models/Booking');
const QRCode = require('qrcode');
const { broadcastSlotUpdate } = require('../config/socket');

class BookingService {
  /**
   * Automatically release slots that were temporarily reserved but expired without payment
   */
  static async releaseExpiredReservations() {
    const now = new Date();
    const expiredSlots = await Slot.find({
      status: 'RESERVED',
      reservedUntil: { $lt: now }
    });

    for (const slot of expiredSlots) {
      slot.status = 'AVAILABLE';
      slot.bookingId = null;
      slot.reservedUntil = null;
      await slot.save();

      // Update associated booking if still pending
      if (slot.bookingId) {
        await Booking.findByIdAndUpdate(slot.bookingId, {
          bookingStatus: 'CANCELLED',
          cancellationReason: 'Reservation timeout - payment not completed within 10 minutes.'
        });
      }

      broadcastSlotUpdate(slot.stationId, {
        slotId: slot._id,
        status: 'AVAILABLE',
        portId: slot.portId
      });
    }

    return expiredSlots.length;
  }

  /**
   * Generate QR Code data URL for booking pass
   */
  static async generateQRCodeData(booking) {
    try {
      const qrPayload = JSON.stringify({
        ref: booking.bookingReference,
        stationId: booking.stationId,
        date: booking.bookingDate,
        startTime: booking.startTime,
        endTime: booking.endTime,
        amount: booking.amount
      });
      return await QRCode.toDataURL(qrPayload);
    } catch (err) {
      return `QR_${booking.bookingReference}`;
    }
  }

  /**
   * Unique booking reference generator
   */
  static generateReference() {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    return `EV-BK-${randomNum}`;
  }
}

module.exports = BookingService;
