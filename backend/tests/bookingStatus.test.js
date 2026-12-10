const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBookingStatusTransition } = require('../services/bookingService');

test('validateBookingStatusTransition accepts valid sequential transitions', () => {
  const result = validateBookingStatusTransition('pending', 'driver-assigned');
  assert.equal(result.success, true);
});

test('validateBookingStatusTransition rejects invalid jumps', () => {
  const result = validateBookingStatusTransition('pending', 'confirmed');
  assert.equal(result.success, false);
  assert.match(result.message, /invalid status transition/i);
});

test('validateBookingStatusTransition rejects same status updates', () => {
  const result = validateBookingStatusTransition('confirmed', 'confirmed');
  assert.equal(result.success, false);
  assert.match(result.message, /already in the requested status/i);
});
