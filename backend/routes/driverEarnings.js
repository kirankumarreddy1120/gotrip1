const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getDriverEarningsController, getDriverEarningsHistoryController } = require('../controllers/driverEarningsController');

const router = express.Router();

router.get('/', authenticate, getDriverEarningsController);
router.get('/history', authenticate, getDriverEarningsHistoryController);

module.exports = router;
