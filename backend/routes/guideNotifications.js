const express = require('express');
const { authenticate } = require('../middlewares/auth');
const { getGuideNotificationsController, readGuideNotificationController, deleteGuideNotificationController } = require('../controllers/guideNotificationController');

const router = express.Router();

router.get('/', authenticate, getGuideNotificationsController);
router.put('/:id/read', authenticate, readGuideNotificationController);
router.delete('/:id', authenticate, deleteGuideNotificationController);

module.exports = router;
