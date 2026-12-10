const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { registerPushTokenController } = require('../controllers/pushTokenController');

const router = express.Router();

router.post('/', authenticate, registerPushTokenController);

module.exports = router;
