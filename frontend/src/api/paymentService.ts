import { appConfig } from '../config/env';

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'succeeded' | 'failed';
  provider: 'stripe' | 'razorpay';
  gatewayKey?: string;
}

const mockDelay = () => new Promise((resolve) => window.setTimeout(resolve, 180));

export const paymentService = {
  async createPaymentIntent(amount: number, currency = 'INR') {
    await mockDelay();
    return {
      data: {
        id: `pi_${Date.now()}`,
        amount,
        currency,
        status: 'requires_payment_method',
        provider: 'razorpay',
        gatewayKey: appConfig.razorpayKeyId || 'rzp_test_placeholder'
      } satisfies PaymentIntent
    };
  },

  async confirmPayment(id: string) {
    await mockDelay();
    return {
      data: {
        id,
        amount: 34900,
        currency: 'INR',
        status: 'succeeded',
        provider: 'razorpay',
        gatewayKey: appConfig.razorpayKeyId || 'rzp_test_placeholder'
      } satisfies PaymentIntent
    };
  }
};

export default paymentService;
