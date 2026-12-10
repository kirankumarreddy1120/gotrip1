const test = require('node:test');
const assert = require('node:assert/strict');
const { buildPaymentSummary } = require('../utils/paymentUtils');
const { validatePaymentPayload } = require('../validators/paymentValidator');

test('buildPaymentSummary computes totals correctly', () => {
  const summary = buildPaymentSummary({ amount: 1000, gst: 120, discount: 100 });
  assert.equal(summary.amount, 1000);
  assert.equal(summary.gst, 120);
  assert.equal(summary.discount, 100);
  assert.equal(summary.grandTotal, 1020);
});

test('validatePaymentPayload accepts a complete payment payload', () => {
  const result = validatePaymentPayload({
    booking: 'booking-id',
    traveller: 'traveller-id',
    amount: 1000,
    gst: 120,
    discount: 100,
    paymentMethod: 'card'
  });

  assert.equal(result.success, true);
  assert.equal(result.data.grandTotal, 1020);
});
