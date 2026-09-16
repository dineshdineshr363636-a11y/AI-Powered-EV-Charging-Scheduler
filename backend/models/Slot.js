const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    stationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: true,
      index: true
    },
    portId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChargingPort',
      required: true,
      index: true
    },
    date: {
      type: String, // Format: YYYY-MM-DD
      required: true,
      index: true
    },
    startTime: {
      type: String, // Format: HH:mm (e.g., '14:00')
      required: true
    },
    endTime: {
      type: String, // Format: HH:mm (e.g., '15:00')
      required: true
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'RESERVED', 'BOOKED', 'COMPLETED', 'CANCELLED'],
      default: 'AVAILABLE',
      index: true
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null
    },
    reservedUntil: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Compound unique index to prevent double bookings on the exact same port, date, and start time
slotSchema.index({ portId: 1, date: 1, startTime: 1 }, { unique: true });

module.exports = mongoose.model('Slot', slotSchema);
