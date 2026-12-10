const test = require('node:test');
const assert = require('node:assert/strict');
const { buildBookingAnalytics } = require('../utils/bookingUtils');

test('buildBookingAnalytics returns admin analytics metrics', () => {
  const analytics = buildBookingAnalytics([
    { destination: 'Paris', driver: 'driver-1', guide: 'guide-1', status: 'cancelled', grandTotal: 1000, travelStartDate: '2024-01-01', travelEndDate: '2024-01-04', totalDays: 4 },
    { destination: 'Paris', driver: 'driver-2', guide: 'guide-2', status: 'trip-completed', grandTotal: 3000, travelStartDate: '2024-02-01', travelEndDate: '2024-02-03', totalDays: 3 },
    { destination: 'London', driver: 'driver-3', guide: 'guide-1', status: 'confirmed', grandTotal: 2500, travelStartDate: '2024-02-02', travelEndDate: '2024-02-05', totalDays: 4 },
    { destination: 'Rome', driver: 'driver-1', guide: 'guide-3', status: 'pending', grandTotal: 2000, travelStartDate: '2024-03-01', travelEndDate: '2024-03-02', totalDays: 2 }
  ]);

  assert.equal(analytics.mostVisitedDestination, 'Paris');
  assert.equal(analytics.mostBookedGuide, 'guide-1');
  assert.equal(analytics.mostBookedDriver, 'driver-1');
  assert.equal(analytics.monthlyRevenue, 5500);
  assert.equal(analytics.monthlyBookings, 4);
  assert.equal(analytics.cancellationRate, 25);
  assert.equal(analytics.averageTripDuration, 3.25);
  assert.equal(analytics.averageBookingValue, 2125);
});
