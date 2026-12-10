const { buildDriverDashboard } = require('../services/driverDashboardService');

async function getDriverDashboardController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const dashboard = await buildDriverDashboard(req.user.sub);

    return res.status(200).json({ success: true, data: dashboard });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDriverDashboardController
};
