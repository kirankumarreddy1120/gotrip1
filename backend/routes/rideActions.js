const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { acceptRideRequestController, rejectRideRequestController } = require('../controllers/rideActionController');

const router = express.Router();

router.put('/:bookingId/accept', authenticate, acceptRideRequestController);
router.put('/:bookingId/reject', authenticate, rejectRideRequestController);

module.exports = router;
