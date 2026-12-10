const test = require('node:test');
const assert = require('node:assert/strict');
const { createGatewayService } = require('../services/gateways/gatewayFactory');

test('createGatewayService returns a gateway service for manual provider', async () => {
  const gateway = createGatewayService('manual');
  const order = await gateway.createOrder({ amount: 1000 });
  assert.equal(order.provider, 'manual');
});

test('createGatewayService supports future providers through the same interface', async () => {
  const gateway = createGatewayService('stripe');
  const order = await gateway.createOrder({ amount: 1000 });
  assert.ok(order);
});
