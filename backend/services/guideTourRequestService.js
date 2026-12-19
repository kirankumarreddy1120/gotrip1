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
    .populate({ path: 'traveller', select: 'name email phone' })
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
    travellerEmail: booking.traveller?.email || '',
    travellerPhone: booking.traveller?.phone || '',
    source: booking.source || 'N/A',
    destination: booking.destination || 'N/A',
    selectedTouristPlaces: booking.selectedTouristPlaces?.map((place) => place.name).filter(Boolean) || [],
    travelDates: booking.travelStartDate ? new Date(booking.travelStartDate).toISOString().split('T')[0] : 'N/A',
    tripDuration: booking.totalDays ? `${booking.totalDays} day(s)` : 'N/A',
    languagesRequired: booking.guideLanguage ? [booking.guideLanguage] : [],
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
