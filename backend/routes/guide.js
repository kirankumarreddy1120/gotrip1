const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getGuideProfileController, updateGuideProfileController } = require('../controllers/guideProfileController');

const router = express.Router();

router.get('/profile', authenticate, getGuideProfileController);
router.put('/profile', authenticate, updateGuideProfileController);

module.exports = router;
