const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true
    },
    bookingId: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    traveller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Traveller',
      required: true,
      index: true
    },
    travellerId: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    gst: {
      type: Number,
      default: 0,
      min: 0
    },
    discount: {
      type: Number,
      default: 0,
      min: 0
    },
    grandTotal: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMethod: {
      type: String,
      required: true,
      trim: true
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    paymentGateway: {
      type: String,
      default: 'manual',
      trim: true
    },
    failureReason: {
      type: String,
      default: null,
      trim: true
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Payment', paymentSchema);
