const test = require('node:test');
const assert = require('node:assert/strict');
const { markPaymentSuccess } = require('../services/paymentService');

test('markPaymentSuccess returns a confirmation payload for a successful payment', async () => {
  const result = await markPaymentSuccess({ paymentId: 'dummy', transactionId: 'txn-1', paymentMethod: 'card' });
  assert.equal(result.confirmation.paymentStatus, 'paid');
});
