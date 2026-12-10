const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBookingPayload, validateBookingHistoryQuery } = require('../validators/bookingValidator');

test('validateBookingPayload requires destination, travel dates, tourist places, cab, and guide', () => {
  const result = validateBookingPayload({
    traveller: 'traveller-1',
    source: 'Delhi',
    destination: '',
    travelStartDate: '2026-08-01',
    travelEndDate: '2026-08-03',
    totalDays: 2,
    cabType: 'Sedan',
    selectedTouristPlaces: [],
    cabCharges: 2000,
    guideCharges: 1500,
    tourCharges: 1000,
    gst: 0
  });

  assert.equal(result.success, false);
  assert.match(result.message, /destination|tourist places|driver|guide/i);
});

test('validateBookingPayload accepts a complete booking payload', () => {
  const result = validateBookingPayload({
    source: 'Delhi',
    destination: 'Goa',
    travelStartDate: '2026-08-01',
    travelEndDate: '2026-08-03',
    totalDays: 2,
    cabType: 'Sedan',
    driver: 'driver-123',
    guide: 'guide-123',
    selectedTouristPlaces: ['place-1', 'place-2'],
    cabCharges: 2000,
    guideCharges: 1500,
    tourCharges: 1000,
    gst: 0
  });

  assert.equal(result.success, true);
  assert.equal(result.data.destination, 'Goa');
  assert.equal(result.data.driver, 'driver-123');
  assert.equal(result.data.guide, 'guide-123');
  assert.deepEqual(result.data.selectedTouristPlaces, ['place-1', 'place-2']);
  assert.equal(result.data.grandTotal, 4500);
});

test('validateBookingHistoryQuery parses pagination, sorting, search, date range, and status filters', () => {
  const result = validateBookingHistoryQuery({
    page: '2',
    limit: '5',
    sortBy: 'travelStartDate',
    sortOrder: 'desc',
    search: 'Goa',
    startDate: '2026-08-01',
    endDate: '2026-08-31',
    status: 'confirmed'
  });

  assert.equal(result.success, true);
  assert.deepEqual(result.pagination, { page: 2, limit: 5 });
  assert.deepEqual(result.sort, { sortBy: 'travelStartDate', sortOrder: 'desc' });
  assert.deepEqual(result.filter, {
    status: 'confirmed',
    search: 'Goa',
    dateRange: { startDate: '2026-08-01', endDate: '2026-08-31' }
  });
});

test('validateBookingHistoryQuery rejects invalid pagination', () => {
  const result = validateBookingHistoryQuery({ page: '0', limit: '0' });

  assert.equal(result.success, false);
  assert.match(result.message, /page|limit/i);
});
