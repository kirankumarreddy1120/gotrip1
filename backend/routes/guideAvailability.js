const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { updateGuideAvailabilityController } = require('../controllers/guideAvailabilityController');

const router = express.Router();

router.put('/', authenticate, updateGuideAvailabilityController);

module.exports = router;
