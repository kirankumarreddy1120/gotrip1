const mongoose = require('mongoose');
const { Payment, Booking, Traveller } = require('../models');
const { generatePaymentId, generateTransactionId, generateOrderId, buildPaymentSummary } = require('../utils/paymentUtils');
const { createGatewayService } = require('./gateways/gatewayFactory');

function buildOfflinePaymentSuccessResult({ paymentId, transactionId, paymentMethod, paymentGateway }) {
  return {
    payment: {
      paymentId,
      transactionId: transactionId || 'offline-transaction',
      paymentMethod: paymentMethod || 'manual',
      paymentGateway: paymentGateway || 'manual',
      paymentStatus: 'paid'
    },
    booking: null,
    confirmation: {
      bookingId: null,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentId,
      transactionId: transactionId || 'offline-transaction',
      grandTotal: 0
    }
  };
}

async function createPayment(payload) {
  const validation = require('../validators/paymentValidator').validatePaymentPayload(payload);
  if (!validation.success) {
    const error = new Error(validation.message);
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findOne({ _id: payload.booking || payload.bookingId }).lean();
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  const traveller = await Traveller.findById(payload.traveller || payload.travellerId);
  if (!traveller) {
    const error = new Error('Traveller not found');
    error.statusCode = 404;
    throw error;
  }

  const pricing = buildPaymentSummary(validation.data);
  const payment = await Payment.create({
    paymentId: generatePaymentId(),
    booking: booking._id,
    bookingId: booking.bookingId,
    traveller: traveller._id,
    travellerId: traveller._id.toString(),
    amount: pricing.amount,
    gst: pricing.gst,
    discount: pricing.discount,
    grandTotal: pricing.grandTotal,
    paymentMethod: validation.data.paymentMethod,
    transactionId: generateTransactionId(),
    paymentGateway: validation.data.paymentGateway || 'manual',
    paymentStatus: validation.data.paymentStatus || 'pending'
  });

  return payment;
}

async function listPayments(filter = {}, options = {}) {
  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 10;
  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? -1 : 1;

  const query = Payment.find(filter)
    .populate('booking')
    .populate('traveller')
    .sort({ [sortBy]: sortOrder });

  const [total, payments] = await Promise.all([
    Payment.countDocuments(filter),
    query.skip((page - 1) * limit).limit(limit).lean()
  ]);

  return {
    data: payments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

function buildPaymentDetails(payment) {
  const timeline = [
    { label: 'Payment Initiated', date: payment.createdAt, status: 'initiated' },
    ...(payment.paymentStatus === 'paid' ? [{ label: 'Payment Confirmed', date: payment.updatedAt, status: 'confirmed' }] : []),
    ...(payment.paymentStatus === 'failed' ? [{ label: 'Payment Failed', date: payment.updatedAt, status: 'failed' }] : []),
    ...(payment.paymentStatus === 'refunded' ? [{ label: 'Payment Refunded', date: payment.updatedAt, status: 'refunded' }] : [])
  ];

  return {
    _id: payment._id,
    paymentId: payment.paymentId,
    booking: payment.booking || null,
    traveller: payment.traveller || null,
    amount: payment.amount,
    taxes: payment.gst,
    discounts: payment.discount,
    grandTotal: payment.grandTotal,
    transaction: {
      transactionId: payment.transactionId,
      paymentMethod: payment.paymentMethod,
      paymentGateway: payment.paymentGateway,
      paymentStatus: payment.paymentStatus,
      failureReason: payment.failureReason || null
    },
    paymentStatus: payment.paymentStatus,
    paymentTimeline: timeline,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt
  };
}

async function getPaymentById(paymentId) {
  const payment = await Payment.findOne({ paymentId })
    .populate({
      path: 'booking',
      populate: { path: 'selectedTouristPlaces', select: 'name placeName title' }
    })
    .populate('traveller')
    .lean();
  if (!payment) {
    const error = new Error('Payment not found');
    error.statusCode = 404;
    throw error;
  }

  return buildPaymentDetails(payment);
}

async function updatePayment(paymentId, payload) {
  const payment = await Payment.findOne({ paymentId });
  if (!payment) {
    const error = new Error('Payment not found');
    error.statusCode = 404;
    throw error;
  }

  const validation = require('../validators/paymentValidator').validatePaymentPayload({ ...payment.toObject(), ...payload });
  if (!validation.success) {
    const error = new Error(validation.message);
    error.statusCode = 400;
    throw error;
  }

  Object.assign(payment, validation.data);
  await payment.save();
  return payment;
}

async function deletePayment(paymentId) {
  const payment = await Payment.findOneAndDelete({ paymentId });
  if (!payment) {
    const error = new Error('Payment not found');
    error.statusCode = 404;
    throw error;
  }

  return payment;
}

async function createPaymentOrder({ bookingId, travellerId, paymentMethod = 'card', paymentGateway = 'manual' }) {
  if (!bookingId || typeof bookingId !== 'string' || !bookingId.trim()) {
    const error = new Error('Booking ID is required');
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findOne({ bookingId: bookingId.trim() }).lean();
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.traveller?.toString() !== travellerId) {
    const error = new Error('Booking does not belong to the logged-in traveller');
    error.statusCode = 403;
    throw error;
  }

  if (booking.paymentStatus === 'paid') {
    const error = new Error('Payment is already completed');
    error.statusCode = 409;
    throw error;
  }

  const amount = Number(booking.grandTotal || 0);
  const gst = Number(booking.gst || 0);
  const discount = Number(booking.discount || 0);
  const grandTotal = Math.max(0, amount + gst - discount);

  const existingPendingPayment = await Payment.findOne({ booking: booking._id, paymentStatus: 'pending' });
  if (existingPendingPayment) {
    return {
      payment: existingPendingPayment,
      summary: {
        orderId: existingPendingPayment.paymentId,
        amount: existingPendingPayment.amount,
        gst: existingPendingPayment.gst,
        discount: existingPendingPayment.discount,
        grandTotal: existingPendingPayment.grandTotal,
        paymentMethod,
        paymentStatus: existingPendingPayment.paymentStatus
      }
    };
  }

  const gateway = createGatewayService(paymentGateway);
  const providerOrder = await gateway.createOrder({
    amount: grandTotal,
    currency: 'INR',
    metadata: {
      bookingId: booking.bookingId,
      travellerId: travellerId.toString(),
      paymentMethod
    }
  });

  const payment = await Payment.create({
    paymentId: generateOrderId(),
    booking: booking._id,
    bookingId: booking.bookingId,
    traveller: booking.traveller,
    travellerId: travellerId.toString(),
    amount,
    gst,
    discount,
    grandTotal,
    paymentMethod,
    transactionId: generateTransactionId(),
    paymentGateway,
    paymentStatus: 'pending'
  });

  return {
    payment,
    providerOrder,
    summary: {
      orderId: payment.paymentId,
      amount: payment.amount,
      gst: payment.gst,
      discount: payment.discount,
      grandTotal: payment.grandTotal,
      paymentMethod: payment.paymentMethod,
      paymentStatus: payment.paymentStatus,
      provider: providerOrder.provider
    }
  };
}

async function markPaymentSuccess({ paymentId, transactionId, paymentMethod, paymentGateway = 'manual' }) {
  if (!paymentId || typeof paymentId !== 'string' || !paymentId.trim()) {
    const error = new Error('Payment ID is required');
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.connection.readyState || mongoose.connection.readyState !== 1) {
    return buildOfflinePaymentSuccessResult({ paymentId, transactionId, paymentMethod, paymentGateway });
  }

  const payment = await Payment.findOne({ paymentId: paymentId.trim() });
  if (!payment) {
    const error = new Error('Payment not found');
    error.statusCode = 404;
    throw error;
  }

  if (payment.paymentStatus === 'paid') {
    return {
      payment,
      booking: await Booking.findOne({ bookingId: payment.bookingId }).lean()
    };
  }

  const booking = await Booking.findOne({ bookingId: payment.bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  payment.paymentStatus = 'paid';
  payment.transactionId = transactionId || payment.transactionId;
  payment.paymentMethod = paymentMethod || payment.paymentMethod;
  payment.paymentGateway = paymentGateway;

  booking.paymentStatus = 'paid';
  booking.status = 'confirmed';
  booking.tripStatus = 'not-started';

  await Promise.all([payment.save(), booking.save()]);

  return {
    payment,
    booking,
    confirmation: {
      bookingId: booking.bookingId,
      status: booking.status,
      paymentStatus: payment.paymentStatus,
      paymentId: payment.paymentId,
      transactionId: payment.transactionId,
      grandTotal: payment.grandTotal
    }
  };
}

async function markPaymentFailure({ paymentId, failureReason, paymentGateway = 'manual' }) {
  if (!paymentId || typeof paymentId !== 'string' || !paymentId.trim()) {
    const error = new Error('Payment ID is required');
    error.statusCode = 400;
    throw error;
  }

  if (!failureReason || typeof failureReason !== 'string' || !failureReason.trim()) {
    const error = new Error('Failure reason is required');
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.connection.readyState || mongoose.connection.readyState !== 1) {
    return {
      payment: {
        paymentId,
        paymentStatus: 'failed',
        failureReason: failureReason.trim(),
        paymentGateway
      },
      booking: null,
      confirmation: {
        bookingId: null,
        status: 'payment-pending',
        paymentStatus: 'failed',
        paymentId,
        failureReason: failureReason.trim(),
        retryable: true
      }
    };
  }

  const payment = await Payment.findOne({ paymentId: paymentId.trim() });
  if (!payment) {
    const error = new Error('Payment not found');
    error.statusCode = 404;
    throw error;
  }

  const booking = await Booking.findOne({ bookingId: payment.bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  payment.paymentStatus = 'failed';
  payment.paymentGateway = paymentGateway;
  payment.failureReason = failureReason.trim();

  booking.paymentStatus = 'failed';
  booking.status = 'payment-pending';

  await Promise.all([payment.save(), booking.save()]);

  return {
    payment,
    booking,
    confirmation: {
      bookingId: booking.bookingId,
      status: booking.status,
      paymentStatus: payment.paymentStatus,
      paymentId: payment.paymentId,
      failureReason: payment.failureReason,
      retryable: true
    }
  };
}

module.exports = {
  createPayment,
  listPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
  createPaymentOrder,
  markPaymentSuccess,
  markPaymentFailure
};
