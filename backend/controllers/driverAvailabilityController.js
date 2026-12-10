const { validateDriverAvailabilityUpdate } = require('../validators/driverAvailabilityValidator');
const { updateDriverAvailability } = require('../services/driverAvailabilityService');

async function updateDriverAvailabilityController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateDriverAvailabilityUpdate(req.body);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const driver = await updateDriverAvailability(req.user.sub, validation.data);

    return res.status(200).json({
      success: true,
      data: driver
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  updateDriverAvailabilityController
};
