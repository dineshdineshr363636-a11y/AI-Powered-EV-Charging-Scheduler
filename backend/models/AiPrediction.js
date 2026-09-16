const mongoose = require('mongoose');

const aiPredictionSchema = new mongoose.Schema(
  {
    stationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: true,
      index: true
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true
    },
    time: {
      type: String, // HH:mm
      required: true
    },
    predictedDemand: {
      type: Number, // Estimated arrival count
      default: 0
    },
    predictedOccupancy: {
      type: Number, // Estimated occupied ports
      default: 0
    },
    predictedWaitingTime: {
      type: Number, // In minutes
      default: 0
    },
    congestionLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'LOW'
    },
    confidenceScore: {
      type: Number,
      default: 0.90
    }
  },
  {
    timestamps: true
  }
);

aiPredictionSchema.index({ stationId: 1, date: 1, time: 1 });

module.exports = mongoose.model('AiPrediction', aiPredictionSchema);
