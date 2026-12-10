const { validateRideActionParams } = require('../validators/rideActionValidator');
const { acceptRideRequest, rejectRideRequest } = require('../services/rideActionService');

async function acceptRideRequestController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateRideActionParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await acceptRideRequest(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function rejectRideRequestController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateRideActionParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await rejectRideRequest(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  acceptRideRequestController,
  rejectRideRequestController
};
