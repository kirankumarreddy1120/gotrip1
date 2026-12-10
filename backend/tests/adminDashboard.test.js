const test = require('node:test');
const assert = require('node:assert/strict');
const { buildAdminOverviewStats } = require('../services/adminService');

test('buildAdminOverviewStats derives summary values from admin records', () => {
  const stats = buildAdminOverviewStats({
    travellers: 12,
    drivers: 8,
    guides: 5,
    bookings: 30,
    payments: 28,
    revenue: 450000,
    activeDrivers: 6,
    pendingBookings: 4,
    pendingPayments: 3
  });

  assert.equal(stats.travellers, 12);
  assert.equal(stats.drivers, 8);
  assert.equal(stats.guides, 5);
  assert.equal(stats.bookings, 30);
  assert.equal(stats.revenue, 450000);
  assert.equal(stats.activeDrivers, 6);
  assert.equal(stats.pendingBookings, 4);
  assert.equal(stats.pendingPayments, 3);
});
