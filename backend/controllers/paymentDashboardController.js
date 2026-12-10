const { buildPaymentDashboard } = require('../services/paymentDashboardService');

async function getPaymentDashboardController(req, res, next) {
  try {
    const role = req.user?.role === 'admin' ? 'admin' : 'traveller';
    const dashboard = await buildPaymentDashboard(role, req.user?.sub);
    return res.status(200).json({ success: true, data: dashboard });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getPaymentDashboardController };
