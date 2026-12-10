const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getBookingDashboardController } = require('../controllers/bookingDashboardController');

const router = express.Router();
router.get('/', authenticate, getBookingDashboardController);

module.exports = router;
