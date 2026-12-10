const express = require('express');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const {
  getAdminDashboardController,
  listAdminTravellersController,
  listAdminDriversController,
  listAdminGuidesController,
  listAdminBookingsController,
  listAdminPaymentsController,
  getAdminAnalyticsController
} = require('../controllers/adminController');

const router = express.Router();

router.use(authenticate, authorizeRoles('admin'));
router.get('/dashboard', getAdminDashboardController);
router.get('/travellers', listAdminTravellersController);
router.get('/drivers', listAdminDriversController);
router.get('/guides', listAdminGuidesController);
router.get('/bookings', listAdminBookingsController);
router.get('/payments', listAdminPaymentsController);
router.get('/analytics', getAdminAnalyticsController);

module.exports = router;
