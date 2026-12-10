const { validateNotificationId } = require('../validators/notificationValidator');
const { getNotifications, getUnreadNotificationCount, markNotificationAsRead, deleteNotification } = require('../services/notificationService');

async function getTravellerNotificationsController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const notifications = await getNotifications(req.user.sub, 'traveller');
    const unreadCount = await getUnreadNotificationCount(req.user.sub, 'traveller');
    return res.status(200).json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    return next(error);
  }
}

async function readTravellerNotificationController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const validation = validateNotificationId(req.params.id);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const notification = await markNotificationAsRead(req.user.sub, validation.notificationId, 'traveller');
    return res.status(200).json({ success: true, data: notification });
  } catch (error) {
    return next(error);
  }
}

async function deleteTravellerNotificationController(req, res, next) {
  try {
    if (req.user?.role !== 'traveller') {
      return res.status(403).json({ success: false, error: { message: 'Traveller role required' } });
    }

    const validation = validateNotificationId(req.params.id);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const result = await deleteNotification(req.user.sub, validation.notificationId, 'traveller');
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTravellerNotificationsController,
  readTravellerNotificationController,
  deleteTravellerNotificationController
};
