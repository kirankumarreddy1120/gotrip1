const { Booking } = require('../models');
const { buildBookingDashboardStats } = require('../utils/bookingUtils');

async function getBookingDashboard(role, userId) {
  const filter = role === 'traveller'
    ? { traveller: userId }
    : role === 'driver'
      ? { driver: userId }
      : role === 'guide'
        ? { guide: userId }
        : {};

  const bookings = await Booking.find(filter).lean();
  return buildBookingDashboardStats(role, bookings, userId);
}

module.exports = {
  getBookingDashboard
};
