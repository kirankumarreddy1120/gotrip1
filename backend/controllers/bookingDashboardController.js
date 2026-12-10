const { getBookingDashboard } = require('../services/bookingDashboardService');

async function getBookingDashboardController(req, res, next) {
  try {
    const role = req.user?.role || 'admin';
    const dashboard = await getBookingDashboard(role, req.user?.sub);
    return res.status(200).json({ success: true, data: dashboard });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getBookingDashboardController
};
