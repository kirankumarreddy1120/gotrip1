const { Booking } = require('../models');

async function getDriverRideRequests(userId, query = {}) {
  const page = query.pagination?.page || 1;
  const limit = query.pagination?.limit || 10;
  const sortBy = query.sort?.sortBy || 'createdAt';
  const sortOrder = query.sort?.sortOrder || 'asc';
  const { status, search } = query.filter || {};

  const filters = {
    driver: userId,
    status: 'pending'
  };

  if (status) {
    filters.status = status;
  }

  const bookingQuery = Booking.find(filters)
    .populate({ path: 'traveller', select: 'name email phone' });

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    bookingQuery.or([
      { bookingId: searchRegex },
      { travelDate: { $regex: searchRegex } }
    ]);
  }

  const sortDirection = sortOrder === 'desc' ? -1 : 1;
  bookingQuery.sort({ [sortBy]: sortDirection });

  const total = await Booking.countDocuments(filters);
  const bookings = await bookingQuery.skip((page - 1) * limit).limit(limit).lean();

  const rideRequests = bookings.map((booking) => ({
    id: booking._id,
    travellerName: booking.traveller?.name || 'Unknown Traveller',
    travellerEmail: booking.traveller?.email || '',
    travellerPhone: booking.traveller?.phone || '',
    source: booking.source || 'N/A',
    destination: booking.destination || 'N/A',
    travelDate: booking.travelStartDate ? new Date(booking.travelStartDate).toISOString().split('T')[0] : 'N/A',
    estimatedDistance: booking.totalDistance ? `${booking.totalDistance} km` : 'N/A',
    estimatedDuration: booking.totalDays ? `${booking.totalDays} day(s)` : 'N/A',
    tripCost: booking.grandTotal || booking.cabCharges || 0,
    bookingStatus: booking.status
  }));

  return {
    data: rideRequests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

module.exports = {
  getDriverRideRequests
};
