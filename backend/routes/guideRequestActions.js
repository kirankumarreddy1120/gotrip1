const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { acceptGuideRequestController, rejectGuideRequestController } = require('../controllers/guideRequestActionController');

const router = express.Router();

router.put('/:bookingId/accept', authenticate, acceptGuideRequestController);
router.put('/:bookingId/reject', authenticate, rejectGuideRequestController);

module.exports = router;
