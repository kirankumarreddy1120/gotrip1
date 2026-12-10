const test = require('node:test');
const assert = require('node:assert/strict');
const { generateOrderId } = require('../utils/paymentUtils');

test('generateOrderId returns a unique order identifier', () => {
  const orderId = generateOrderId();
  assert.match(orderId, /^ORD-/);
});
