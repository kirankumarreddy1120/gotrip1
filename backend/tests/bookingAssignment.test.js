const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBookingStatusTransition } = require('../services/bookingService');
const { buildBookingSummary } = require('../utils/bookingUtils');

test('assignment flow keeps booking status aligned with driver and guide assignment', () => {
  const result = validateBookingStatusTransition('pending', 'driver-assigned');
  assert.equal(result.success, true);
});

test('assignment flow rejects invalid status progression', () => {
  const result = validateBookingStatusTransition('pending', 'confirmed');
  assert.equal(result.success, false);
  assert.match(result.message, /invalid status transition/i);
});

test('buildBookingSummary returns a complete pre-payment breakdown', () => {
  const summary = buildBookingSummary({
    cabCharges: 1000,
    guideCharges: 500,
    entryFees: 300,
    gst: 120,
    discount: 100,
    selectedTouristPlaces: ['p1', 'p2', 'p3'],
    totalDistance: 180,
    estimatedTime: '6h',
    totalDays: 3
  });

  assert.equal(summary.totalTouristPlaces, 3);
  assert.equal(summary.totalDistance, 180);
  assert.equal(summary.estimatedTravelTime, '6h');
  assert.equal(summary.travelDays, 3);
  assert.equal(summary.entryFees, 300);
  assert.equal(summary.discount, 100);
  assert.equal(summary.grandTotal, 1820);
});
