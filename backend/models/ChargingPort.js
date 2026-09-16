const mongoose = require('mongoose');

const chargingPortSchema = new mongoose.Schema(
  {
    stationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: true
    },
    portNumber: {
      type: String,
      required: [true, 'Port number or identifier is required'],
      trim: true
    },
    connectorType: {
      type: String,
      enum: ['CCS2', 'Type 2', 'CHAdeMO', 'Bharat DC-001'],
      required: true,
      default: 'CCS2'
    },
    chargingSpeed: {
      type: String,
      enum: ['Standard', 'Fast', 'Ultra-Fast'],
      default: 'Fast'
    },
    powerOutput: {
      type: Number, // kW
      required: [true, 'Power output in kW is required'],
      default: 60
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'IN_USE', 'RESERVED', 'MAINTENANCE', 'OFFLINE'],
      default: 'AVAILABLE'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('ChargingPort', chargingPortSchema);
