const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Station name is required'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    address: {
      type: String,
      required: [true, 'Station address is required']
    },
    city: {
      type: String,
      default: 'Bengaluru'
    },
    state: {
      type: String,
      default: 'Karnataka'
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required']
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required']
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere'
      }
    },
    operatingHours: {
      open: { type: String, default: '00:00' },
      close: { type: String, default: '23:59' },
      is24Hours: { type: Boolean, default: true }
    },
    pricing: {
      type: Number, // ₹ per kWh
      required: [true, 'Pricing per kWh is required'],
      default: 14.5
    },
    images: {
      type: [String],
      default: [
        'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80'
      ]
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 1,
      max: 5
    },
    totalRatings: {
      type: Number,
      default: 0
    },
    totalPorts: {
      type: Number,
      default: 4
    },
    availablePorts: {
      type: Number,
      default: 4
    },
    amenities: {
      type: [String],
      default: ['Restroom', 'Cafe', 'WiFi', 'Sheltered Bay']
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'MAINTENANCE', 'CLOSED'],
      default: 'ACTIVE'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Populate coordinates from latitude and longitude on save
stationSchema.pre('save', function (next) {
  if (this.isModified('latitude') || this.isModified('longitude')) {
    this.location = {
      type: 'Point',
      coordinates: [this.longitude, this.latitude]
    };
  }
  next();
});

// Virtual populate ports
stationSchema.virtual('ports', {
  ref: 'ChargingPort',
  localField: '_id',
  foreignField: 'stationId'
});

module.exports = mongoose.model('Station', stationSchema);
