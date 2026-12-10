const { getTravellerDashboard } = require('../services/travellerDashboardService');

async function getTravellerDashboardController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const dashboard = await getTravellerDashboard(req.user.sub);

    return res.status(200).json({ success: true, data: dashboard });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTravellerDashboardController
};
