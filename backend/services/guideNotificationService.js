const { getNotifications, markNotificationAsRead, deleteNotification, getUnreadNotificationCount } = require('./notificationService');

async function getGuideNotifications(userId) {
  return getNotifications(userId, 'guide');
}

async function getGuideUnreadCount(userId) {
  return getUnreadNotificationCount(userId, 'guide');
}

async function markGuideNotificationAsRead(userId, notificationId) {
  return markNotificationAsRead(userId, notificationId, 'guide');
}

async function deleteGuideNotification(userId, notificationId) {
  return deleteNotification(userId, notificationId, 'guide');
}

module.exports = {
  getGuideNotifications,
  getGuideUnreadCount,
  markGuideNotificationAsRead,
  deleteGuideNotification
};
