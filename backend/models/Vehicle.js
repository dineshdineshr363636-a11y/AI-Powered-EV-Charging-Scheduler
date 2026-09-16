const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle registration number is required'],
      trim: true,
      uppercase: true
    },
    vehicleModel: {
      type: String,
      required: [true, 'Vehicle model is required'],
      trim: true
    },
    batteryCapacity: {
      type: Number,
      required: [true, 'Battery capacity in kWh is required'],
      min: [1, 'Capacity must be at least 1 kWh']
    },
    currentBatteryPercentage: {
      type: Number,
      default: 30,
      min: 0,
      max: 100
    },
    chargingType: {
      type: String,
      enum: ['CCS2', 'Type 2', 'CHAdeMO', 'Bharat DC-001'],
      default: 'CCS2'
    },
    isDefault: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
