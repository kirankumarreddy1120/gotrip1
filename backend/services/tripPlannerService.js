const { TripPlan, TouristPlace, Destination } = require('../models');

function calculateTripSummary(selectedTouristPlaces, destinationDistance) {
  const totalDistance = Number(destinationDistance || 0) + selectedTouristPlaces.reduce((sum, place) => sum + (place.distance || 0), 0);
  const estimatedDays = Math.max(1, Math.ceil((selectedTouristPlaces.length + 1) / 3));
  const estimatedTravelTime = `${Math.max(1, Math.round(totalDistance / 40))}h`;

  return {
    totalDistance,
    estimatedDays,
    estimatedTravelTime
  };
}

async function createTripPlan(travellerId, payload) {
  const destination = await Destination.findById(payload.destinationId);
  if (!destination) {
    const error = new Error('Destination not found');
    error.statusCode = 404;
    throw error;
  }

  const touristPlaces = await TouristPlace.find({ _id: { $in: payload.selectedTouristPlaces } });
  if (touristPlaces.length !== payload.selectedTouristPlaces.length) {
    const error = new Error('One or more tourist places not found');
    error.statusCode = 404;
    throw error;
  }

  const summary = calculateTripSummary(touristPlaces, destination.averageBudget);

  const tripPlan = await TripPlan.create({
    traveller: travellerId,
    sourceLocation: payload.sourceLocation,
    destination: destination._id,
    selectedTouristPlaces: payload.selectedTouristPlaces,
    ...summary
  });

  return tripPlan;
}

async function getTripPlan(tripPlanId, travellerId) {
  const tripPlan = await TripPlan.findOne({ _id: tripPlanId, traveller: travellerId }).populate(['destination', 'selectedTouristPlaces']);

  if (!tripPlan) {
    const error = new Error('Trip plan not found');
    error.statusCode = 404;
    throw error;
  }

  return tripPlan;
}

async function updateTripPlan(tripPlanId, travellerId, payload) {
  const tripPlan = await TripPlan.findOne({ _id: tripPlanId, traveller: travellerId });
  if (!tripPlan) {
    const error = new Error('Trip plan not found');
    error.statusCode = 404;
    throw error;
  }

  if (payload.destinationId) {
    const destination = await Destination.findById(payload.destinationId);
    if (!destination) {
      const error = new Error('Destination not found');
      error.statusCode = 404;
      throw error;
    }
    tripPlan.destination = destination._id;
  }

  if (payload.sourceLocation) {
    tripPlan.sourceLocation = payload.sourceLocation;
  }

  if (payload.selectedTouristPlaces) {
    const touristPlaces = await TouristPlace.find({ _id: { $in: payload.selectedTouristPlaces } });
    if (touristPlaces.length !== payload.selectedTouristPlaces.length) {
      const error = new Error('One or more tourist places not found');
      error.statusCode = 404;
      throw error;
    }
    tripPlan.selectedTouristPlaces = payload.selectedTouristPlaces;
  }

  const summary = calculateTripSummary(await TouristPlace.find({ _id: { $in: tripPlan.selectedTouristPlaces } }), tripPlan.destination?.averageBudget || 0);
  tripPlan.totalDistance = summary.totalDistance;
  tripPlan.estimatedDays = summary.estimatedDays;
  tripPlan.estimatedTravelTime = summary.estimatedTravelTime;

  await tripPlan.save();
  return tripPlan;
}

async function deleteTripPlan(tripPlanId, travellerId) {
  const tripPlan = await TripPlan.findOneAndDelete({ _id: tripPlanId, traveller: travellerId });

  if (!tripPlan) {
    const error = new Error('Trip plan not found');
    error.statusCode = 404;
    throw error;
  }

  return true;
}

module.exports = {
  createTripPlan,
  getTripPlan,
  updateTripPlan,
  deleteTripPlan
};
