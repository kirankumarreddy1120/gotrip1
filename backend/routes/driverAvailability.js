const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { updateDriverAvailabilityController } = require('../controllers/driverAvailabilityController');

const router = express.Router();

router.put('/', authenticate, updateDriverAvailabilityController);

module.exports = router;
