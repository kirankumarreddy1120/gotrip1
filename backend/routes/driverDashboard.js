const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getDriverDashboardController } = require('../controllers/driverDashboardController');

const router = express.Router();

router.get('/', authenticate, getDriverDashboardController);

module.exports = router;
