const { validateDriverProfileUpdate } = require('../validators/driverProfileValidator');
const { getDriverProfile, updateDriverProfile } = require('../services/driverProfileService');

async function getDriverProfileController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const driver = await getDriverProfile(req.user.sub);

    return res.status(200).json({
      success: true,
      data: driver
    });
  } catch (error) {
    return next(error);
  }
}

async function updateDriverProfileController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateDriverProfileUpdate(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const driver = await updateDriverProfile(req.user.sub, validation.data);

    return res.status(200).json({
      success: true,
      data: driver
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDriverProfileController,
  updateDriverProfileController
};
