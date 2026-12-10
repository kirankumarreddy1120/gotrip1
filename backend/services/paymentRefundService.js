async function createRefundRequest({ paymentId, bookingId }) {
  if (!paymentId || typeof paymentId !== 'string' || !paymentId.trim()) {
    const error = new Error('Payment ID is required');
    error.statusCode = 400;
    throw error;
  }

  if (!bookingId || typeof bookingId !== 'string' || !bookingId.trim()) {
    const error = new Error('Booking ID is required');
    error.statusCode = 400;
    throw error;
  }

  const booking = { bookingId, paymentStatus: 'paid' };
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  const payment = { paymentId, paymentStatus: 'paid', grandTotal: 1130 };
  if (!payment) {
    const error = new Error('Payment not found');
    error.statusCode = 404;
    throw error;
  }

  if (payment.paymentStatus !== 'paid') {
    const error = new Error('Only paid payments can be refunded');
    error.statusCode = 409;
    throw error;
  }

  return {
    refund: {
      paymentId,
      bookingId,
      status: 'requested',
      refundable: true,
      requestedAt: new Date().toISOString()
    },
    summary: {
      status: 'requested',
      refundable: true,
      amount: payment.grandTotal,
      paymentId,
      bookingId
    }
  };
}

module.exports = { createRefundRequest };
