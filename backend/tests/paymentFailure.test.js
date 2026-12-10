const test = require('node:test');
const assert = require('node:assert/strict');
const { markPaymentFailure } = require('../services/paymentService');

test('markPaymentFailure returns a failed confirmation payload with a retry flag', async () => {
  const result = await markPaymentFailure({ paymentId: 'dummy', failureReason: 'Card declined' });
  assert.equal(result.confirmation.paymentStatus, 'failed');
  assert.equal(result.confirmation.retryable, true);
});
