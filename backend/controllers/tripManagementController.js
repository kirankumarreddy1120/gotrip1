const { validateTripManagementParams } = require('../validators/tripManagementValidator');
const { startTrip, completeTrip } = require('../services/tripManagementService');

async function startTripController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateTripManagementParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await startTrip(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function completeTripController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateTripManagementParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await completeTrip(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  startTripController,
  completeTripController
};
