const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRideActionParams } = require('../validators/rideActionValidator');

test('validateRideActionParams accepts booking id', () => {
  const result = validateRideActionParams('booking-123');

  assert.equal(result.success, true);
  assert.equal(result.bookingId, 'booking-123');
});

test('validateRideActionParams rejects empty booking id', () => {
  const result = validateRideActionParams('   ');

  assert.equal(result.success, false);
  assert.match(result.message, /booking id/i);
});
