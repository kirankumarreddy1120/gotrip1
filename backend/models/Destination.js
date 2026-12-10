const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    destinationName: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    images: [
      {
        type: String,
        default: ''
      }
    ],
    category: {
      type: String,
      required: true,
      trim: true
    },
    bestSeason: {
      type: String,
      required: true,
      trim: true
    },
    averageBudget: {
      type: Number,
      required: true,
      min: 0
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    coordinates: {
      latitude: {
        type: Number,
        required: true
      },
      longitude: {
        type: Number,
        required: true
      }
    },
    touristPlaces: [
      {
        type: String,
        trim: true
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Destination', destinationSchema);
