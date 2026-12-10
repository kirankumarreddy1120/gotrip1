const { validateDriverNotificationId } = require('../validators/driverNotificationValidator');
const { getDriverNotifications, getDriverUnreadCount, readDriverNotification, deleteDriverNotification } = require('../services/driverNotificationService');

async function getDriverNotificationsController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const notifications = await getDriverNotifications(req.user.sub);
    const unreadCount = await getDriverUnreadCount(req.user.sub);
    return res.status(200).json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    return next(error);
  }
}

async function readDriverNotificationController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateDriverNotificationId(req.params.id);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const notification = await readDriverNotification(req.user.sub, validation.notificationId);
    return res.status(200).json({ success: true, data: notification });
  } catch (error) {
    return next(error);
  }
}

async function deleteDriverNotificationController(req, res, next) {
  try {
    if (req.user?.role !== 'driver') {
      return res.status(403).json({ success: false, error: { message: 'Driver role required' } });
    }

    const validation = validateDriverNotificationId(req.params.id);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const result = await deleteDriverNotification(req.user.sub, validation.notificationId);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDriverNotificationsController,
  readDriverNotificationController,
  deleteDriverNotificationController
};
