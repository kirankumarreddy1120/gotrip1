const { Booking } = require('../models');
const { buildBookingAnalytics } = require('../utils/bookingUtils');

async function getBookingAnalytics() {
  const bookings = await Booking.find({}).lean();
  return buildBookingAnalytics(bookings);
}

module.exports = {
  getBookingAnalytics
};
