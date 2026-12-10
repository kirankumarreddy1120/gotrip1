const test = require('node:test');
const assert = require('node:assert/strict');
const { buildPaymentDashboard } = require('../services/paymentDashboardService');

test('buildPaymentDashboard returns traveller payment metrics', async () => {
  const result = await buildPaymentDashboard('traveller', 'traveller-1');
  assert.equal(result.totalPayments, 2);
  assert.equal(result.totalSpent, 2000);
  assert.equal(result.pendingPayments, 1);
  assert.ok(Array.isArray(result.recentTransactions));
});

test('buildPaymentDashboard returns admin payment metrics', async () => {
  const result = await buildPaymentDashboard('admin');
  assert.equal(result.totalRevenue, 3000);
  assert.equal(result.successfulPayments, 2);
  assert.equal(result.failedPayments, 1);
  assert.equal(result.pendingRefunds, 1);
  assert.ok(Array.isArray(result.monthlyRevenue));
});
