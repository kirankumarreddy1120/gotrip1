function generatePaymentId() {
  const prefix = 'PMT';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

function generateTransactionId() {
  const prefix = 'TXN';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

function generateOrderId() {
  const prefix = 'ORD';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

function buildPaymentSummary(payload = {}) {
  const amount = Number(payload.amount || 0);
  const gst = Number(payload.gst || 0);
  const discount = Number(payload.discount || 0);
  const grandTotal = Math.max(0, amount + gst - discount);

  return {
    amount,
    gst,
    discount,
    grandTotal
  };
}

module.exports = {
  generatePaymentId,
  generateTransactionId,
  generateOrderId,
  buildPaymentSummary
};
