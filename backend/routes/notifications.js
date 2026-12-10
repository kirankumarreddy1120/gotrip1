const express = require('express');
const { authenticate } = require('../middlewares/auth');
const {
  getTravellerNotificationsController,
  readTravellerNotificationController,
  deleteTravellerNotificationController
} = require('../controllers/notificationController');

const router = express.Router();

router.get('/', authenticate, getTravellerNotificationsController);
router.put('/:id/read', authenticate, readTravellerNotificationController);
router.delete('/:id', authenticate, deleteTravellerNotificationController);

module.exports = router;
