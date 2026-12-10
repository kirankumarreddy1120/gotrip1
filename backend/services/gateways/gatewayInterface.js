class PaymentGatewayService {
  constructor() {
    if (new.target === PaymentGatewayService) {
      throw new TypeError('PaymentGatewayService is an abstract class');
    }
  }

  async createOrder() {
    throw new Error('createOrder must be implemented');
  }

  async verifyPayment() {
    throw new Error('verifyPayment must be implemented');
  }

  async handleFailure() {
    throw new Error('handleFailure must be implemented');
  }
}

module.exports = { PaymentGatewayService };
