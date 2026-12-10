const express = require('express');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { getBookingAnalyticsController } = require('../controllers/bookingAnalyticsController');

const router = express.Router();
router.get('/', authenticate, authorizeRoles('admin'), getBookingAnalyticsController);

module.exports = router;
