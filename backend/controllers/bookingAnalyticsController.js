const { getBookingAnalytics } = require('../services/bookingAnalyticsService');

async function getBookingAnalyticsController(req, res, next) {
  try {
    const analytics = await getBookingAnalytics();
    return res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getBookingAnalyticsController
};
