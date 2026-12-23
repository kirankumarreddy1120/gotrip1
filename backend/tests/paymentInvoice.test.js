const test = require('node:test');
const assert = require('node:assert/strict');
const { createPaymentInvoice } = require('../services/paymentInvoiceService');

test('createPaymentInvoice returns a PDF buffer for a payment', () => {
  const invoice = createPaymentInvoice({
    payment: {
      paymentId: 'pay-1',
      amount: 1000,
      gst: 180,
      discount: 50,
      grandTotal: 1130,
      paymentStatus: 'paid',
      createdAt: new Date('2026-07-29T10:00:00.000Z'),
      booking: { bookingId: 'BKG-001', source: 'Delhi', destination: 'Goa' },
      traveller: { name: 'Asha Sharma', email: 'asha@example.com', phone: '+91 99999 99999' }
    }
  });

  assert.ok(Buffer.isBuffer(invoice));
  assert.equal(invoice.subarray(0, 4).toString(), '%PDF');
  assert.ok(invoice.includes(Buffer.from('(GoTrip India)')));
  assert.ok(invoice.includes(Buffer.from('(PAYMENT INVOICE)')));
  assert.ok(invoice.includes(Buffer.from('(Asha Sharma)')));
  assert.ok(invoice.includes(Buffer.from('(INR 1130.00)')));
});
