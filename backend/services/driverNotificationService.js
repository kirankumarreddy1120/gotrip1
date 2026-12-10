const { getNotifications, markNotificationAsRead, deleteNotification, getUnreadNotificationCount } = require('./notificationService');

async function getDriverNotifications(userId) {
  return getNotifications(userId, 'driver');
}

async function getDriverUnreadCount(userId) {
  return getUnreadNotificationCount(userId, 'driver');
}

async function readDriverNotification(userId, notificationId) {
  return markNotificationAsRead(userId, notificationId, 'driver');
}

async function deleteDriverNotification(userId, notificationId) {
  return deleteNotification(userId, notificationId, 'driver');
}

module.exports = {
  getDriverNotifications,
  getDriverUnreadCount,
  readDriverNotification,
  deleteDriverNotification
};
