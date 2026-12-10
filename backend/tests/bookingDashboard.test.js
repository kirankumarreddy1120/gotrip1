const test = require('node:test');
const assert = require('node:assert/strict');
const { buildBookingDashboardStats } = require('../utils/bookingUtils');

test('buildBookingDashboardStats returns traveller booking counts and spending', () => {
  const stats = buildBookingDashboardStats('traveller', [
    { status: 'confirmed', paymentStatus: 'paid', grandTotal: 2000 },
    { status: 'trip-completed', paymentStatus: 'paid', grandTotal: 1500 },
    { status: 'cancelled', paymentStatus: 'failed', grandTotal: 800 }
  ]);

  assert.equal(stats.upcomingTrips, 1);
  assert.equal(stats.completedTrips, 1);
  assert.equal(stats.cancelledTrips, 1);
  assert.equal(stats.totalSpending, 3500);
});

test('buildBookingDashboardStats returns driver booking counts and earnings', () => {
  const stats = buildBookingDashboardStats('driver', [
    { status: 'driver-assigned', paymentStatus: 'pending', grandTotal: 1000 },
    { status: 'trip-completed', paymentStatus: 'paid', grandTotal: 2200 },
    { status: 'cancelled', paymentStatus: 'failed', grandTotal: 900 }
  ], 'driver-1');

  assert.equal(stats.assignedTrips, 1);
  assert.equal(stats.completedTrips, 1);
  assert.equal(stats.earnings, 2200);
});

test('buildBookingDashboardStats returns guide tour counts and earnings', () => {
  const stats = buildBookingDashboardStats('guide', [
    { status: 'guide-assigned', paymentStatus: 'pending', grandTotal: 1200 },
    { status: 'trip-completed', paymentStatus: 'paid', grandTotal: 1800 },
    { status: 'cancelled', paymentStatus: 'failed', grandTotal: 500 }
  ], 'guide-1');

  assert.equal(stats.assignedTours, 1);
  assert.equal(stats.completedTours, 1);
  assert.equal(stats.earnings, 1800);
});

test('buildBookingDashboardStats returns admin booking totals and revenue', () => {
  const stats = buildBookingDashboardStats('admin', [
    { status: 'pending', paymentStatus: 'pending', grandTotal: 1000 },
    { status: 'trip-completed', paymentStatus: 'paid', grandTotal: 3000 },
    { status: 'cancelled', paymentStatus: 'failed', grandTotal: 500 },
    { status: 'confirmed', paymentStatus: 'paid', grandTotal: 1800 }
  ]);

  assert.equal(stats.totalBookings, 4);
  assert.equal(stats.revenue, 4800);
  assert.equal(stats.cancelledBookings, 1);
  assert.equal(stats.pendingBookings, 1);
});
