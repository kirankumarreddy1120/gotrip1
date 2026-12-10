const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getGuideTourRequestsController } = require('../controllers/guideTourRequestController');

const router = express.Router();

router.get('/', authenticate, getGuideTourRequestsController);

module.exports = router;
