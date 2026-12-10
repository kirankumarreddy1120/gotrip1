const { TouristPlace, Destination } = require('../models');

async function listTouristPlaces(query) {
  const { page, limit, filters } = query;
  const skip = (page - 1) * limit;

  const [touristPlaces, total] = await Promise.all([
    TouristPlace.find(filters).populate('destination', 'destinationName state').skip(skip).limit(limit),
    TouristPlace.countDocuments(filters)
  ]);

  return {
    touristPlaces,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

async function getTouristPlaceById(touristPlaceId) {
  const touristPlace = await TouristPlace.findById(touristPlaceId).populate('destination', 'destinationName state');

  if (!touristPlace) {
    const error = new Error('Tourist place not found');
    error.statusCode = 404;
    throw error;
  }

  const nearbyPlaces = await TouristPlace.find({
    destination: touristPlace.destination._id,
    _id: { $ne: touristPlace._id }
  }).limit(5).lean();

  return {
    touristPlace,
    nearbyPlaces
  };
}

module.exports = {
  listTouristPlaces,
  getTouristPlaceById
};
