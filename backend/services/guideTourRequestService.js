const { Booking, Traveller, Destination, TouristPlace } = require('../models');

async function getGuideTourRequests(userId, query = {}) {
  const page = query.pagination?.page || 1;
  const limit = query.pagination?.limit || 10;
  const sortBy = query.sort?.sortBy || 'createdAt';
  const sortOrder = query.sort?.sortOrder || 'asc';
  const { status, search } = query.filter || {};

  const filters = {
    guide: userId
  };

  if (status) {
    filters.status = status;
  }

  const bookingQuery = Booking.find(filters)
    .populate({ path: 'traveller', select: 'name' })
    .populate({ path: 'selectedDestinations', select: 'name' })
    .populate({ path: 'selectedTouristPlaces', select: 'name' });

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

  const requests = bookings.map((booking) => ({
    id: booking._id,
    travellerName: booking.traveller?.name || 'Unknown Traveller',
    destination: booking.selectedDestinations?.[0]?.name || 'N/A',
    selectedTouristPlaces: booking.selectedTouristPlaces?.map((place) => place.name).filter(Boolean) || [],
    travelDates: booking.travelDate ? new Date(booking.travelDate).toISOString().split('T')[0] : 'N/A',
    tripDuration: booking.days ? `${booking.days} day(s)` : 'N/A',
    languagesRequired: booking.languagesRequired || [],
    bookingStatus: booking.status
  }));

  return {
    data: requests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

module.exports = {
  getGuideTourRequests
};
