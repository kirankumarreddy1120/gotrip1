const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDriverNotificationId } = require('../validators/driverNotificationValidator');

test('validateDriverNotificationId accepts a notification id', () => {
  const result = validateDriverNotificationId('notif-123');

  assert.equal(result.success, true);
  assert.equal(result.notificationId, 'notif-123');
});

test('validateDriverNotificationId rejects an empty id', () => {
  const result = validateDriverNotificationId('   ');

  assert.equal(result.success, false);
  assert.match(result.message, /notification id/i);
});
