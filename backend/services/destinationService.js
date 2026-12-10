const { Destination, TouristPlace } = require('../models');

async function listDestinations(query) {
  const { page, limit, filters, sort } = query;
  const skip = (page - 1) * limit;

  const [destinations, total] = await Promise.all([
    Destination.find(filters).sort(sort).skip(skip).limit(limit),
    Destination.countDocuments(filters)
  ]);

  return {
    destinations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

async function getDestinationById(destinationId) {
  const destination = await Destination.findById(destinationId);

  if (!destination) {
    const error = new Error('Destination not found');
    error.statusCode = 404;
    throw error;
  }

  const touristPlaces = await TouristPlace.find({ destination: destination._id }).lean();
  const nearbyAttractions = await TouristPlace.find({ destination: destination._id, rating: { $gte: 4 } }).limit(5).lean();

  return {
    destination,
    touristPlaces,
    nearbyAttractions
  };
}

module.exports = {
  listDestinations,
  getDestinationById
};
