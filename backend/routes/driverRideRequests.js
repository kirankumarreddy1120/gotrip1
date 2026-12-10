const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getDriverRideRequestsController } = require('../controllers/driverRideRequestController');

const router = express.Router();

router.get('/', authenticate, getDriverRideRequestsController);

module.exports = router;
