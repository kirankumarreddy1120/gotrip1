const { Booking } = require('../models');

async function startTrip(userId, bookingId) {
  const booking = await Booking.findOne({ _id: bookingId, cab: userId });

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.status !== 'confirmed') {
    const error = new Error('Only confirmed bookings can be started');
    error.statusCode = 409;
    throw error;
  }

  booking.tripStatus = 'in-progress';
  booking.tripStartTime = new Date();
  booking.tripEndTime = null;
  booking.tripDuration = 0;
  await booking.save();

  return booking;
}

async function completeTrip(userId, bookingId) {
  const booking = await Booking.findOne({ _id: bookingId, cab: userId });

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.tripStatus !== 'in-progress') {
    const error = new Error('Only active trips can be completed');
    error.statusCode = 409;
    throw error;
  }

  booking.tripStatus = 'completed';
  booking.status = 'completed';
  booking.tripEndTime = new Date();

  if (booking.tripStartTime) {
    const durationMs = booking.tripEndTime - booking.tripStartTime;
    booking.tripDuration = Math.round(durationMs / 60000);
  }

  await booking.save();

  return booking;
}

module.exports = {
  startTrip,
  completeTrip
};
