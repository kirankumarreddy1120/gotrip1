const test = require('node:test');
const assert = require('node:assert/strict');

const { buildBookingDetails } = require('../services/bookingService');

test('buildBookingDetails returns detailed booking information with timeline and cost breakdown', () => {
  const booking = buildBookingDetails({
    bookingId: 'BK-TEST-001',
    status: 'pending',
    paymentStatus: 'pending',
    traveller: { name: 'Asha' },
    driver: { name: 'Ravi' },
    guide: { name: 'Nina' },
    selectedTouristPlaces: [{ name: 'Beach' }],
    cabCharges: 1200,
    guideCharges: 800,
    tourCharges: 500,
    gst: 100,
    grandTotal: 2600,
    totalDays: 2,
    travelStartDate: '2026-08-01',
    travelEndDate: '2026-08-03',
    estimatedTime: '6h',
    totalDistance: 240,
    createdAt: '2026-07-01T00:00:00.000Z',
    acceptedAt: '2026-07-02T00:00:00.000Z'
  });

  assert.ok(booking);
  assert.ok(booking.travellerDetails);
  assert.ok(booking.driverDetails || booking.guideDetails);
  assert.ok(Array.isArray(booking.selectedTouristPlaces));
  assert.ok(booking.tripCost);
  assert.ok(booking.tripDuration);
  assert.ok(Array.isArray(booking.bookingTimeline));
  assert.equal(booking.bookingStatus, 'pending');
  assert.equal(booking.paymentStatus, 'pending');
});
