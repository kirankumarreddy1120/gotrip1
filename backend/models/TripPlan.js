const mongoose = require('mongoose');

const tripPlanSchema = new mongoose.Schema(
  {
    traveller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Traveller',
      required: true
    },
    sourceLocation: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true
    },
    selectedTouristPlaces: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TouristPlace'
      }
    ],
    totalDistance: {
      type: Number,
      default: 0,
      min: 0
    },
    estimatedDays: {
      type: Number,
      default: 1,
      min: 1
    },
    estimatedTravelTime: {
      type: String,
      default: '0h'
    },
    status: {
      type: String,
      enum: ['draft', 'saved'],
      default: 'saved'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('TripPlan', tripPlanSchema);
