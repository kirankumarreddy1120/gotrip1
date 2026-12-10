const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getGuideEarningsController, getGuideEarningsHistoryController } = require('../controllers/guideEarningsController');

const router = express.Router();

router.get('/', authenticate, getGuideEarningsController);
router.get('/history', authenticate, getGuideEarningsHistoryController);

module.exports = router;
