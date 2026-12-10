import { describe, expect, it } from 'vitest';
import { calculatePaymentBreakdown } from './paymentFlow';

describe('calculatePaymentBreakdown', () => {
  it('computes the expected gst and total for a booking summary', () => {
    const breakdown = calculatePaymentBreakdown({ cabCost: 1200, guideCost: 1800, hotelEstimate: 15000 });

    expect(breakdown.gst).toBe(2160);
    expect(breakdown.grandTotal).toBe(20160);
  });
});
