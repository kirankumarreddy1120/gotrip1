const { PaymentGatewayService } = require('./gatewayInterface');

class ManualGatewayService extends PaymentGatewayService {
  async createOrder({ amount, currency = 'INR', metadata = {} }) {
    return {
      provider: 'manual',
      orderId: `manual-${Date.now()}`,
      amount,
      currency,
      metadata
    };
  }

  async verifyPayment(payload = {}) {
    return {
      provider: 'manual',
      verified: true,
      payload
    };
  }

  async handleFailure(payload = {}) {
    return {
      provider: 'manual',
      handled: true,
      payload
    };
  }
}

module.exports = { ManualGatewayService };