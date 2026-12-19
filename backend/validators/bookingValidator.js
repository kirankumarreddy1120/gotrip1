const { buildBookingSummary } = require('../utils/bookingUtils');

function validateBookingPayload(payload = {}) {
  const errors = [];
  const allowedFields = ['traveller', 'source', 'destination', 'travelStartDate', 'travelEndDate', 'totalDays', 'cabType', 'driver', 'driverName', 'guide', 'guideName', 'selectedTouristPlaces', 'guideLanguage', 'totalDistance', 'estimatedTime', 'cabCharges', 'guideCharges', 'tourCharges', 'entryFees', 'gst', 'discount'];

  if (payload && typeof payload === 'object') {
    Object.keys(payload).forEach((key) => {
      if (!allowedFields.includes(key)) {
        errors.push(`field '${key}' is not allowed`);
      }
    });
  }

  if (payload.source !== undefined && (!payload.source || typeof payload.source !== 'string' || !payload.source.trim())) {
    errors.push('source is required');
  }

  if (payload.destination !== undefined && (!payload.destination || typeof payload.destination !== 'string' || !payload.destination.trim())) {
    errors.push('destination is required');
  }

  if (payload.travelStartDate !== undefined && (!payload.travelStartDate || Number.isNaN(Date.parse(payload.travelStartDate)))) {
    errors.push('travelStartDate must be a valid date');
  }

  if (payload.travelEndDate !== undefined && (!payload.travelEndDate || Number.isNaN(Date.parse(payload.travelEndDate)))) {
    errors.push('travelEndDate must be a valid date');
  }

  if (payload.travelStartDate && payload.travelEndDate) {
    const start = new Date(payload.travelStartDate);
    const end = new Date(payload.travelEndDate);
    if (end < start) {
      errors.push('travelEndDate cannot be before travelStartDate');
    }
  }

  if (payload.totalDays !== undefined && (!payload.totalDays || Number.isNaN(Number(payload.totalDays)) || Number(payload.totalDays) < 1)) {
    errors.push('totalDays must be a positive number');
  }

  if (payload.cabType !== undefined && (!payload.cabType || typeof payload.cabType !== 'string' || !payload.cabType.trim())) {
    errors.push('cabType is required');
  }

  if (payload.driver !== undefined && (!payload.driver || typeof payload.driver !== 'string' || !payload.driver.trim())) {
    errors.push('driver is required');
  }

  if (payload.guide !== undefined && (!payload.guide || typeof payload.guide !== 'string' || !payload.guide.trim())) {
    errors.push('guide is required');
  }

  if (payload.selectedTouristPlaces !== undefined && (!Array.isArray(payload.selectedTouristPlaces) || payload.selectedTouristPlaces.length === 0)) {
    errors.push('selectedTouristPlaces must include at least one tourist place');
  }

  const pricing = buildBookingSummary(payload);

  if (pricing.grandTotal < 0) {
    errors.push('grandTotal cannot be negative');
  }

  if (errors.length > 0) {
    return {
      success: false,
      message: errors.join('; ')
    };
  }

  return {
    success: true,
    data: {
      ...payload,
      ...pricing,
      totalDays: Number(payload.totalDays),
      totalDistance: Number(payload.totalDistance || 0),
      cabCharges: pricing.cabCharges,
      guideCharges: pricing.guideCharges,
      tourCharges: pricing.tourCharges,
      entryFees: pricing.entryFees,
      gst: pricing.gst,
      discount: pricing.discount,
      grandTotal: pricing.grandTotal
    }
  };
}

function validateBookingId(id) {
  if (!id || typeof id !== 'string' || !id.trim()) {
    return {
      success: false,
      message: 'Booking id is required'
    };
  }

  return {
    success: true,
    bookingId: id.trim()
  };
}

function validateBookingCancellation(id) {
  return validateBookingId(id);
}

function validateBookingHistoryQuery(query = {}) {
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
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const startDate = typeof query.startDate === 'string' ? query.startDate.trim() : '';
  const endDate = typeof query.endDate === 'string' ? query.endDate.trim() : '';
  const status = typeof query.status === 'string' ? query.status.trim() : '';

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
    return {
      success: false,
      message: errors.join('; ')
    };
  }

  return {
    success: true,
    pagination: { page, limit },
    sort: { sortBy, sortOrder },
    filter: {
      status: status || undefined,
      search: search || undefined,
      dateRange: startDate || endDate ? { startDate: startDate || undefined, endDate: endDate || undefined } : undefined
    }
  };
}

module.exports = {
  validateBookingPayload,
  validateBookingId,
  validateBookingCancellation,
  validateBookingHistoryQuery
};
