const { validateRideActionParams } = require('../validators/rideActionValidator');
const { acceptGuideRequest, rejectGuideRequest } = require('../services/guideRequestActionService');

async function acceptGuideRequestController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateRideActionParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await acceptGuideRequest(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function rejectGuideRequestController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateRideActionParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await rejectGuideRequest(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  acceptGuideRequestController,
  rejectGuideRequestController
};
