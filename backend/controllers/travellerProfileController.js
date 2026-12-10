const { validateTravellerProfileUpdate } = require('../validators/travellerProfileValidator');
const { getTravellerProfile, updateTravellerProfile } = require('../services/travellerProfileService');

async function getTravellerProfileController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const traveller = await getTravellerProfile(req.user.sub);

    return res.status(200).json({
      success: true,
      data: traveller
    });
  } catch (error) {
    return next(error);
  }
}

async function updateTravellerProfileController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const validation = validateTravellerProfileUpdate(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const traveller = await updateTravellerProfile(req.user.sub, validation.data);

    return res.status(200).json({
      success: true,
      data: traveller
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTravellerProfileController,
  updateTravellerProfileController
};
