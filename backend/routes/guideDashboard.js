const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getGuideDashboardController } = require('../controllers/guideDashboardController');

const router = express.Router();

router.get('/', authenticate, getGuideDashboardController);

module.exports = router;
