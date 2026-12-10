const {
  getAdminDashboardSummary,
  listAdminTravellers,
  listAdminDrivers,
  listAdminGuides,
  listAdminBookings,
  listAdminPayments,
  getAdminAnalytics
} = require('../services/adminService');

async function getAdminDashboardController(req, res, next) {
  try {
    const summary = await getAdminDashboardSummary();
    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    return next(error);
  }
}

async function listAdminTravellersController(req, res, next) {
  try {
    const result = await listAdminTravellers(req.query);
    return res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
  } catch (error) {
    return next(error);
  }
}

async function listAdminDriversController(req, res, next) {
  try {
    const result = await listAdminDrivers(req.query);
    return res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
  } catch (error) {
    return next(error);
  }
}

async function listAdminGuidesController(req, res, next) {
  try {
    const result = await listAdminGuides(req.query);
    return res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
  } catch (error) {
    return next(error);
  }
}

async function listAdminBookingsController(req, res, next) {
  try {
    const result = await listAdminBookings(req.query);
    return res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
  } catch (error) {
    return next(error);
  }
}

async function listAdminPaymentsController(req, res, next) {
  try {
    const result = await listAdminPayments(req.query);
    return res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
  } catch (error) {
    return next(error);
  }
}

async function getAdminAnalyticsController(req, res, next) {
  try {
    const analytics = await getAdminAnalytics();
    return res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminDashboardController,
  listAdminTravellersController,
  listAdminDriversController,
  listAdminGuidesController,
  listAdminBookingsController,
  listAdminPaymentsController,
  getAdminAnalyticsController
};
