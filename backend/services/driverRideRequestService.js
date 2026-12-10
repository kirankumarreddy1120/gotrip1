const { Booking, Traveller, Destination } = require('../models');

async function getDriverRideRequests(userId, query = {}) {
  const page = query.pagination?.page || 1;
  const limit = query.pagination?.limit || 10;
  const sortBy = query.sort?.sortBy || 'createdAt';
  const sortOrder = query.sort?.sortOrder || 'asc';
  const { status, search } = query.filter || {};

  const filters = {
    cab: userId,
    status: 'pending'
  };

  if (status) {
    filters.status = status;
  }

  const bookingQuery = Booking.find(filters)
    .populate({ path: 'traveller', select: 'name' })
    .populate({ path: 'selectedDestinations', select: 'name' });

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
    source: booking.selectedDestinations?.[0]?.name || 'N/A',
    destination: booking.selectedDestinations?.[1]?.name || booking.selectedDestinations?.[0]?.name || 'N/A',
    travelDate: booking.travelDate,
    estimatedDistance: booking.selectedDestinations?.length ? `${booking.selectedDestinations.length * 12} km` : 'N/A',
    estimatedDuration: booking.days ? `${booking.days} day(s)` : 'N/A',
    tripCost: booking.totalCost,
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
