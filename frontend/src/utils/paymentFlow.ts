export interface PaymentBreakdown {
  cabCost: number;
  guideCost: number;
  hotelEstimate: number;
  gst: number;
  grandTotal: number;
}

export function calculatePaymentBreakdown({
  cabCost,
  guideCost,
  hotelEstimate,
  gstRate = 0.12
}: {
  cabCost: number;
  guideCost: number;
  hotelEstimate: number;
  gstRate?: number;
}): PaymentBreakdown {
  const gst = Math.round((cabCost + guideCost + hotelEstimate) * gstRate);
  const grandTotal = cabCost + guideCost + hotelEstimate + gst;

  return {
    cabCost,
    guideCost,
    hotelEstimate,
    gst,
    grandTotal
  };
}
