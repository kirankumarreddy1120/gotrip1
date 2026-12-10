const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRideActionParams } = require('../validators/rideActionValidator');

test('validateRideActionParams accepts booking id', () => {
  const result = validateRideActionParams('507f1f77bcf86cd799439011');

  assert.equal(result.success, true);
  assert.equal(result.bookingId, '507f1f77bcf86cd799439011');
});

test('validateRideActionParams rejects empty booking id', () => {
  const result = validateRideActionParams('');

  assert.equal(result.success, false);
  assert.match(result.message, /required/i);
});
