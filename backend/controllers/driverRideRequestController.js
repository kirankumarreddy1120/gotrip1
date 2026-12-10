const { validateDriverRideRequestQuery } = require('../validators/driverRideRequestValidator');
const { getDriverRideRequests } = require('../services/driverRideRequestService');

async function getDriverRideRequestsController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateDriverRideRequestQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const rideRequests = await getDriverRideRequests(req.user.sub, validation);

    return res.status(200).json({
      success: true,
      data: rideRequests.data,
      pagination: rideRequests.pagination
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDriverRideRequestsController
};
