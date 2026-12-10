const { validateTripManagementParams } = require('../validators/tripManagementValidator');
const { startGuideTour, completeGuideTour } = require('../services/guideTourManagementService');

async function startGuideTourController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateTripManagementParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await startGuideTour(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function completeGuideTourController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateTripManagementParams(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await completeGuideTour(req.user.sub, validation.bookingId);

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  startGuideTourController,
  completeGuideTourController
};
