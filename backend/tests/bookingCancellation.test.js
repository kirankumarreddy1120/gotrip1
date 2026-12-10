const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBookingCancellation } = require('../validators/bookingValidator');

test('validateBookingCancellation accepts a booking id', () => {
  const result = validateBookingCancellation('booking-123');
  assert.equal(result.success, true);
  assert.equal(result.bookingId, 'booking-123');
});

test('validateBookingCancellation rejects an empty id', () => {
  const result = validateBookingCancellation('   ');
  assert.equal(result.success, false);
  assert.match(result.message, /booking id/i);
});
