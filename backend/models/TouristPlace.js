const mongoose = require('mongoose');

const touristPlaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true
    },
    images: [
      {
        type: String,
        default: ''
      }
    ],
    description: {
      type: String,
      required: true,
      trim: true
    },
    entryFee: {
      type: Number,
      default: 0,
      min: 0
    },
    openingTime: {
      type: String,
      trim: true
    },
    closingTime: {
      type: String,
      trim: true
    },
    timeRequired: {
      type: String,
      trim: true
    },
    distance: {
      type: Number,
      default: 0,
      min: 0
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    category: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('TouristPlace', touristPlaceSchema);
