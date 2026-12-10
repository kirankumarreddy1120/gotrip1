const { validateDestinationQuery } = require('../validators/destinationValidator');
const { listDestinations, getDestinationById } = require('../services/destinationService');

async function getTravellerDestinationsController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const query = validateDestinationQuery(req.query);
    const result = await listDestinations(query);

    return res.status(200).json({
      success: true,
      data: result.destinations,
      pagination: result.pagination
    });
  } catch (error) {
    return next(error);
  }
}

async function getTravellerDestinationByIdController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const result = await getDestinationById(req.params.id);

    return res.status(200).json({
      success: true,
      data: {
        destination: result.destination,
        touristPlaces: result.touristPlaces,
        nearbyAttractions: result.nearbyAttractions
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTravellerDestinationsController,
  getTravellerDestinationByIdController
};
