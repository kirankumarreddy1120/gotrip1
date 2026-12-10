const test = require('node:test');
const assert = require('node:assert/strict');
const { validateTripManagementParams } = require('../validators/tripManagementValidator');

test('validateTripManagementParams accepts booking id', () => {
  const result = validateTripManagementParams('booking-123');

  assert.equal(result.success, true);
  assert.equal(result.bookingId, 'booking-123');
});

test('validateTripManagementParams rejects empty booking id', () => {
  const result = validateTripManagementParams('   ');

  assert.equal(result.success, false);
  assert.match(result.message, /booking id/i);
});
