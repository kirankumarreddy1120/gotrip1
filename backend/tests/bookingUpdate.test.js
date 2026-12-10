const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBookingPayload } = require('../validators/bookingValidator');

test('validateBookingPayload allows pre-payment booking update fields', () => {
  const result = validateBookingPayload({
    travelStartDate: '2026-08-01',
    travelEndDate: '2026-08-04',
    cabType: 'SUV',
    driver: 'driver-1',
    guide: 'guide-1',
    selectedTouristPlaces: ['place-1'],
    cabCharges: 2500,
    guideCharges: 1000,
    tourCharges: 800,
    gst: 150
  });

  assert.equal(result.success, true);
  assert.equal(result.data.grandTotal, 4450);
});

test('validateBookingPayload rejects forbidden update fields', () => {
  const result = validateBookingPayload({
    status: 'confirmed',
    paymentStatus: 'paid'
  });

  assert.equal(result.success, false);
  assert.match(result.message, /not allowed/i);
});
