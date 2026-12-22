import { describe, expect, it } from 'vitest';
import { calculatePaymentBreakdown } from './paymentFlow';
import { createUpiPaymentUri } from './upiPayment';

describe('calculatePaymentBreakdown', () => {
  it('computes the expected gst and total for a booking summary', () => {
    const breakdown = calculatePaymentBreakdown({ cabCost: 1200, guideCost: 1800, hotelEstimate: 15000 });

    expect(breakdown.gst).toBe(2160);
    expect(breakdown.grandTotal).toBe(20160);
  });
});

describe('createUpiPaymentUri', () => {
  it('preserves the merchant QR details and adds the exact INR amount', () => {
    const paymentUri = new URL(createUpiPaymentUri(20160));

    expect(paymentUri.protocol).toBe('upi:');
    expect(paymentUri.hostname).toBe('pay');
    expect(paymentUri.searchParams.get('pa')).toBe('9959140719-2@axl');
    expect(paymentUri.searchParams.get('pn')).toBe('Salipela  Poojitha');
    expect(paymentUri.searchParams.get('x_meta')).toBe('WKWmYq7iwSlnXmC5edEbLA');
    expect(paymentUri.searchParams.get('am')).toBe('20160.00');
    expect(paymentUri.searchParams.get('cu')).toBe('INR');
  });

  it('rejects an invalid amount', () => {
    expect(() => createUpiPaymentUri(0)).toThrow('UPI payment amount must be greater than zero.');
  });
});
