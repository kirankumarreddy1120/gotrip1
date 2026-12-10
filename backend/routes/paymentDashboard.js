const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getPaymentDashboardController } = require('../controllers/paymentDashboardController');

const router = express.Router();

router.get('/', authenticate, getPaymentDashboardController);

module.exports = router;
