const mainUpiPaymentUri = 'upi://pay?pa=9959140719-2@axl&pn=Salipela%20%20Poojitha&mc=0000&mode=02&purpose=00&x_meta=WKWmYq7iwSlnXmC5edEbLA';

export function createUpiPaymentUri(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('UPI payment amount must be greater than zero.');
  }

  const paymentUri = new URL(mainUpiPaymentUri);
  paymentUri.searchParams.set('am', amount.toFixed(2));
  paymentUri.searchParams.set('cu', 'INR');
  return paymentUri.toString();
}