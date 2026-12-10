const { buildPaymentSummary } = require('../utils/paymentUtils');

function validatePaymentPayload(payload = {}) {
  const errors = [];
  const allowedFields = ['booking', 'bookingId', 'traveller', 'travellerId', 'amount', 'gst', 'discount', 'paymentMethod', 'paymentGateway', 'paymentStatus', 'failureReason'];

  if (payload && typeof payload === 'object') {
    Object.keys(payload).forEach((key) => {
      if (!allowedFields.includes(key)) {
        errors.push(`field '${key}' is not allowed`);
      }
    });
  }

  if (payload.booking === undefined && payload.bookingId === undefined) {
    errors.push('booking or bookingId is required');
  }

  if (payload.traveller === undefined && payload.travellerId === undefined) {
    errors.push('traveller or travellerId is required');
  }

  if (payload.amount !== undefined && (!Number.isFinite(Number(payload.amount)) || Number(payload.amount) < 0)) {
    errors.push('amount must be a non-negative number');
  }

  if (payload.gst !== undefined && (!Number.isFinite(Number(payload.gst)) || Number(payload.gst) < 0)) {
    errors.push('gst must be a non-negative number');
  }

  if (payload.discount !== undefined && (!Number.isFinite(Number(payload.discount)) || Number(payload.discount) < 0)) {
    errors.push('discount must be a non-negative number');
  }

  if (payload.paymentMethod !== undefined && (!payload.paymentMethod || typeof payload.paymentMethod !== 'string' || !payload.paymentMethod.trim())) {
    errors.push('paymentMethod is required');
  }

  const pricing = buildPaymentSummary(payload);
  if (pricing.grandTotal < 0) {
    errors.push('grandTotal cannot be negative');
  }

  if (errors.length > 0) {
    return { success: false, message: errors.join('; ') };
  }

  return {
    success: true,
    data: {
      ...payload,
      amount: Number(payload.amount || 0),
      gst: Number(payload.gst || 0),
      discount: Number(payload.discount || 0),
      grandTotal: pricing.grandTotal
    }
  };
}

function validatePaymentId(id) {
  if (!id || typeof id !== 'string' || !id.trim()) {
    return { success: false, message: 'Payment id is required' };
  }

  return { success: true, paymentId: id.trim() };
}

function validatePaymentHistoryQuery(query = {}) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  const errors = [];

  if (!Number.isInteger(page) || page < 1) {
    errors.push('page must be a positive integer');
  }

  if (!Number.isInteger(limit) || limit < 1) {
    errors.push('limit must be a positive integer');
  }

  const sortBy = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';
  const startDate = typeof query.startDate === 'string' ? query.startDate.trim() : '';
  const endDate = typeof query.endDate === 'string' ? query.endDate.trim() : '';
  const paymentStatus = typeof query.paymentStatus === 'string' ? query.paymentStatus.trim() : '';

  if (startDate && Number.isNaN(Date.parse(startDate))) {
    errors.push('startDate must be a valid date');
  }

  if (endDate && Number.isNaN(Date.parse(endDate))) {
    errors.push('endDate must be a valid date');
  }

  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      errors.push('endDate cannot be before startDate');
    }
  }

  if (errors.length > 0) {
    return { success: false, message: errors.join('; ') };
  }

  return {
    success: true,
    pagination: { page, limit },
    sort: { sortBy, sortOrder },
    filter: {
      paymentStatus: paymentStatus || undefined,
      dateRange: startDate || endDate ? { startDate: startDate || undefined, endDate: endDate || undefined } : undefined
    }
  };
}

module.exports = {
  validatePaymentPayload,
  validatePaymentId,
  validatePaymentHistoryQuery
};
