const { validateNotificationId } = require('../validators/notificationValidator');
const { getGuideNotifications, getGuideUnreadCount, markGuideNotificationAsRead, deleteGuideNotification } = require('../services/guideNotificationService');

async function getGuideNotificationsController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const notifications = await getGuideNotifications(req.user.sub);
    const unreadCount = await getGuideUnreadCount(req.user.sub);
    return res.status(200).json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    return next(error);
  }
}

async function readGuideNotificationController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateNotificationId(req.params.id);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const notification = await markGuideNotificationAsRead(req.user.sub, validation.notificationId);
    return res.status(200).json({ success: true, data: notification });
  } catch (error) {
    return next(error);
  }
}

async function deleteGuideNotificationController(req, res, next) {
  try {
    if (req.user?.role !== 'guide') {
      return res.status(403).json({ success: false, error: { message: 'Guide role required' } });
    }

    const validation = validateNotificationId(req.params.id);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const result = await deleteGuideNotification(req.user.sub, validation.notificationId);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getGuideNotificationsController,
  readGuideNotificationController,
  deleteGuideNotificationController
};
