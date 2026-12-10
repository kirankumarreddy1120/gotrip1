const { Notification, Traveller, Driver, Guide } = require('../models');

const recipientModels = {
  traveller: Traveller,
  driver: Driver,
  guide: Guide
};

function getRecipientField(role) {
  if (role === 'driver') return 'driver';
  if (role === 'guide') return 'guide';
  return 'traveller';
}

async function createNotification({ recipientId, recipientRole = 'traveller', title, message, type = 'info', metadata = {} }) {
  const model = recipientModels[recipientRole];
  if (!model) {
    const error = new Error('Unsupported recipient role');
    error.statusCode = 400;
    throw error;
  }

  const recipient = await model.findById(recipientId);
  if (!recipient) {
    const error = new Error(`${recipientRole} not found`);
    error.statusCode = 404;
    throw error;
  }

  const payload = {
    [getRecipientField(recipientRole)]: recipientId,
    title,
    message,
    type,
    metadata
  };

  const notification = await Notification.create(payload);

  recipient.notifications = recipient.notifications || [];
  recipient.notifications.push(notification._id);
  await recipient.save();

  return notification;
}

async function getNotifications(userId, role = 'traveller') {
  const model = recipientModels[role];
  if (!model) {
    const error = new Error('Unsupported recipient role');
    error.statusCode = 400;
    throw error;
  }

  const recipient = await model.findById(userId).populate({
    path: 'notifications',
    model: 'Notification',
    options: { sort: { createdAt: -1 } }
  });

  if (!recipient) {
    const error = new Error(`${role} not found`);
    error.statusCode = 404;
    throw error;
  }

  return recipient.notifications || [];
}

async function getUnreadNotificationCount(userId, role = 'traveller') {
  const notifications = await getNotifications(userId, role);
  return notifications.filter((notification) => !notification.isRead).length;
}

async function markNotificationAsRead(userId, notificationId, role = 'traveller') {
  const model = recipientModels[role];
  if (!model) {
    const error = new Error('Unsupported recipient role');
    error.statusCode = 400;
    throw error;
  }

  const recipient = await model.findById(userId);
  if (!recipient) {
    const error = new Error(`${role} not found`);
    error.statusCode = 404;
    throw error;
  }

  const notification = await Notification.findOne({ _id: notificationId, [getRecipientField(role)]: userId });
  if (!notification) {
    const error = new Error('Notification not found');
    error.statusCode = 404;
    throw error;
  }

  notification.isRead = true;
  await notification.save();

  return notification;
}

async function deleteNotification(userId, notificationId, role = 'traveller') {
  const model = recipientModels[role];
  if (!model) {
    const error = new Error('Unsupported recipient role');
    error.statusCode = 400;
    throw error;
  }

  const recipient = await model.findById(userId);
  if (!recipient) {
    const error = new Error(`${role} not found`);
    error.statusCode = 404;
    throw error;
  }

  const notification = await Notification.findOneAndDelete({ _id: notificationId, [getRecipientField(role)]: userId });
  if (!notification) {
    const error = new Error('Notification not found');
    error.statusCode = 404;
    throw error;
  }

  recipient.notifications = (recipient.notifications || []).filter((id) => id.toString() !== notificationId);
  await recipient.save();

  return { deleted: true };
}

module.exports = {
  createNotification,
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  deleteNotification
};
