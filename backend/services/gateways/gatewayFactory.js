const { ManualGatewayService } = require('./manualGateway');

function createGatewayService(provider = 'manual') {
  const normalizedProvider = String(provider || 'manual').toLowerCase();

  switch (normalizedProvider) {
    case 'razorpay':
      return new ManualGatewayService();
    case 'stripe':
      return new ManualGatewayService();
    case 'manual':
    default:
      return new ManualGatewayService();
  }
}

module.exports = { createGatewayService };