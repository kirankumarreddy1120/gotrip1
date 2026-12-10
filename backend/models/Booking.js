const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    traveller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Traveller',
      required: true,
      index: true
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      default: null,
      index: true
    },
    guide: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Guide',
      default: null,
      index: true
    },
    source: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: String,
      required: true,
      trim: true
    },
    selectedTouristPlaces: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TouristPlace'
      }
    ],
    travelStartDate: {
      type: Date,
      required: true
    },
    travelEndDate: {
      type: Date,
      required: true
    },
    totalDays: {
      type: Number,
      required: true,
      min: 1
    },
    cabType: {
      type: String,
      trim: true,
      default: 'Sedan'
    },
    guideLanguage: {
      type: String,
      trim: true,
      default: 'English'
    },
    totalDistance: {
      type: Number,
      default: 0,
      min: 0
    },
    estimatedTime: {
      type: String,
      trim: true,
      default: '0h'
    },
    cabCharges: {
      type: Number,
      default: 0,
      min: 0
    },
    guideCharges: {
      type: Number,
      default: 0,
      min: 0
    },
    tourCharges: {
      type: Number,
      default: 0,
      min: 0
    },
    gst: {
      type: Number,
      default: 0,
      min: 0
    },
    grandTotal: {
      type: Number,
      required: true,
      min: 0
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    status: {
      type: String,
      enum: ['pending', 'driver-assigned', 'guide-assigned', 'payment-pending', 'payment-successful', 'confirmed', 'trip-started', 'trip-completed', 'archived', 'cancelled'],
      default: 'pending'
    },
    tripStatus: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed'],
      default: 'not-started'
    },
    acceptedAt: {
      type: Date,
      default: null
    },
    rejectedAt: {
      type: Date,
      default: null
    },
    tourStartTime: {
      type: Date,
      default: null
    },
    tourEndTime: {
      type: Date,
      default: null
    },
    totalTourDuration: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Booking', bookingSchema);
