const { Booking } = require('../models');

async function startGuideTour(userId, bookingId) {
  const booking = await Booking.findOne({ _id: bookingId, guide: userId });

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
  booking.status = 'confirmed';
  booking.tourStartTime = new Date();
  booking.tourEndTime = null;
  booking.totalTourDuration = 0;
  await booking.save();

  return booking;
}

async function completeGuideTour(userId, bookingId) {
  const booking = await Booking.findOne({ _id: bookingId, guide: userId });

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.tripStatus !== 'in-progress') {
    const error = new Error('Only active tours can be completed');
    error.statusCode = 409;
    throw error;
  }

  booking.tripStatus = 'completed';
  booking.status = 'completed';
  booking.tourEndTime = new Date();

  if (booking.tourStartTime) {
    const durationMs = booking.tourEndTime - booking.tourStartTime;
    booking.totalTourDuration = Math.max(0, Math.round(durationMs / 60000));
  }

  await booking.save();

  return booking;
}

module.exports = {
  startGuideTour,
  completeGuideTour
};
