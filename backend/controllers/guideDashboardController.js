const { buildGuideDashboard } = require('../services/guideDashboardService');

async function getGuideDashboardController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const dashboard = await buildGuideDashboard(req.user.sub);

    return res.status(200).json({ success: true, data: dashboard });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getGuideDashboardController
};
