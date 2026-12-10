const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getTravellerDashboardController } = require('../controllers/travellerDashboardController');

const router = express.Router();

router.get('/', authenticate, getTravellerDashboardController);

module.exports = router;
