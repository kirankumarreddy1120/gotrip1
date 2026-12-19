const { Booking } = require('../models');

async function acceptRideRequest(userId, bookingId) {
  const booking = await Booking.findOne({ _id: bookingId, driver: userId });

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.status !== 'pending') {
    const error = new Error('Only pending bookings can be accepted');
    error.statusCode = 409;
    throw error;
  }

  booking.status = 'confirmed';
  booking.acceptedAt = new Date();
  await booking.save();

  return booking;
}

async function rejectRideRequest(userId, bookingId) {
  const booking = await Booking.findOne({ _id: bookingId, driver: userId });

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.status !== 'pending') {
    const error = new Error('Only pending bookings can be rejected');
    error.statusCode = 409;
    throw error;
  }

  booking.status = 'cancelled';
  booking.rejectedAt = new Date();
  await booking.save();

  return booking;
}

module.exports = {
  acceptRideRequest,
  rejectRideRequest
};
