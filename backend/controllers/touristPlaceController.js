const { validateTouristPlaceQuery } = require('../validators/touristPlaceValidator');
const { listTouristPlaces, getTouristPlaceById } = require('../services/touristPlaceService');

async function getTravellerTouristPlacesController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const query = validateTouristPlaceQuery(req.query);
    const result = await listTouristPlaces(query);

    return res.status(200).json({
      success: true,
      data: result.touristPlaces,
      pagination: result.pagination
    });
  } catch (error) {
    return next(error);
  }
}

async function getTravellerTouristPlaceByIdController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const result = await getTouristPlaceById(req.params.id);

    return res.status(200).json({
      success: true,
      data: {
        touristPlace: result.touristPlace,
        nearbyPlaces: result.nearbyPlaces
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTravellerTouristPlacesController,
  getTravellerTouristPlaceByIdController
};
