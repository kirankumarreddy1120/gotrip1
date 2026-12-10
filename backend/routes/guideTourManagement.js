const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { startGuideTourController, completeGuideTourController } = require('../controllers/guideTourManagementController');

const router = express.Router();

router.put('/:bookingId/start', authenticate, startGuideTourController);
router.put('/:bookingId/complete', authenticate, completeGuideTourController);

module.exports = router;
