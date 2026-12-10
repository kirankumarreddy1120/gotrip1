const express = require('express');
const { authenticate } = require('../middlewares/auth');
const {
  getDriverNotificationsController,
  readDriverNotificationController,
  deleteDriverNotificationController
} = require('../controllers/driverNotificationController');

const router = express.Router();

router.get('/', authenticate, getDriverNotificationsController);
router.put('/:id/read', authenticate, readDriverNotificationController);
router.delete('/:id', authenticate, deleteDriverNotificationController);

module.exports = router;
