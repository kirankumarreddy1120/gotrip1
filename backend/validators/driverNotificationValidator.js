function validateDriverNotificationId(id) {
  if (!id || typeof id !== 'string' || !id.trim()) {
    return {
      success: false,
      message: 'Notification id is required'
    };
  }

  return {
    success: true,
    notificationId: id.trim()
  };
}

module.exports = {
  validateDriverNotificationId
};
