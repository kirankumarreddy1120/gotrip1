const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getDriverProfileController, updateDriverProfileController } = require('../controllers/driverProfileController');

const router = express.Router();

router.get('/profile', authenticate, getDriverProfileController);
router.put('/profile', authenticate, updateDriverProfileController);

module.exports = router;
