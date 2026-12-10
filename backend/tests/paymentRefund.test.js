const test = require('node:test');
const assert = require('node:assert/strict');
const { createRefundRequest } = require('../services/paymentRefundService');

test('createRefundRequest returns a refund summary for a paid payment', async () => {
  const result = await createRefundRequest({ paymentId: 'pay-1', bookingId: 'BKG-001' });
  assert.equal(result.summary.status, 'requested');
  assert.equal(result.summary.refundable, true);
});
