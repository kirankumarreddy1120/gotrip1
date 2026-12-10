const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { startTripController, completeTripController } = require('../controllers/tripManagementController');

const router = express.Router();

router.put('/:bookingId/start', authenticate, startTripController);
router.put('/:bookingId/complete', authenticate, completeTripController);

module.exports = router;
