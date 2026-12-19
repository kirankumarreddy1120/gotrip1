const mongoose = require('mongoose');
const { Booking, Traveller, Driver, Guide, TouristPlace, Notification } = require('../models');
const { generateBookingId, buildBookingSummary } = require('../utils/bookingUtils');

const BOOKING_STATUS_FLOW = {
  pending: ['driver-assigned', 'cancelled'],
  'driver-assigned': ['guide-assigned', 'cancelled'],
  'guide-assigned': ['payment-pending', 'cancelled'],
  'payment-pending': ['payment-successful', 'cancelled'],
  'payment-successful': ['confirmed', 'cancelled'],
  confirmed: ['trip-started', 'cancelled'],
  'trip-started': ['trip-completed', 'cancelled'],
  'trip-completed': ['archived'],
  archived: [],
  cancelled: []
};

function validateBookingStatusTransition(currentStatus, nextStatus) {
  if (!currentStatus || !nextStatus) {
    return { success: false, message: 'Status transition requires both current and next status' };
  }

  if (currentStatus === nextStatus) {
    return { success: false, message: 'The booking is already in the requested status' };
  }

  const allowedTransitions = BOOKING_STATUS_FLOW[currentStatus] || [];
  if (!allowedTransitions.includes(nextStatus)) {
    return { success: false, message: `Invalid status transition from ${currentStatus} to ${nextStatus}` };
  }

  return { success: true };
}

async function updateBookingStatus(bookingId, nextStatus, actor = 'system') {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  const validation = validateBookingStatusTransition(booking.status, nextStatus);
  if (!validation.success) {
    const error = new Error(validation.message);
    error.statusCode = 400;
    throw error;
  }

  booking.status = nextStatus;
  if (nextStatus === 'trip-started') {
    booking.tripStatus = 'in-progress';
    booking.tourStartTime = booking.tourStartTime || new Date();
  }

  if (nextStatus === 'trip-completed') {
    booking.tripStatus = 'completed';
    booking.tourEndTime = booking.tourEndTime || new Date();
  }

  if (nextStatus === 'archived') {
    booking.tripStatus = 'completed';
  }

  booking.metadata = {
    ...(booking.metadata || {}),
    lastStatusUpdatedBy: actor,
    lastStatusUpdatedAt: new Date().toISOString()
  };

  await booking.save();
  return booking;
}

async function createBooking(payload) {
  const validation = require('../validators/bookingValidator').validateBookingPayload(payload);
  if (!validation.success) {
    const error = new Error(validation.message);
    error.statusCode = 400;
    throw error;
  }

  const findAccountByName = async (Model, name) => {
    if (!name || typeof name !== 'string') return null;
    const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return Model.findOne({ name: new RegExp(`^${escapedName}$`, 'i') });
  };

  const [traveller, resolvedDriver, resolvedGuide] = await Promise.all([
    Traveller.findById(payload.traveller),
    payload.driver
      ? Driver.findById(payload.driver)
      : payload.driverName
        ? findAccountByName(Driver, payload.driverName)
        : Promise.resolve(null),
    payload.guide
      ? Guide.findById(payload.guide)
      : payload.guideName
        ? findAccountByName(Guide, payload.guideName)
        : Promise.resolve(null)
  ]);

  if (!traveller) {
    const error = new Error('Traveller not found');
    error.statusCode = 404;
    throw error;
  }

  if (payload.driver && !resolvedDriver) {
    const error = new Error('Driver not found');
    error.statusCode = 404;
    throw error;
  }

  if (payload.guide && !resolvedGuide) {
    const error = new Error('Guide not found');
    error.statusCode = 404;
    throw error;
  }

  const pricing = buildBookingSummary(validation.data);
  const booking = await Booking.create({
    ...validation.data,
    bookingId: generateBookingId(),
    traveller: payload.traveller,
    driver: resolvedDriver?._id || null,
    guide: resolvedGuide?._id || null,
    source: payload.source,
    destination: payload.destination,
    selectedTouristPlaces: payload.selectedTouristPlaces || [],
    travelStartDate: payload.travelStartDate,
    travelEndDate: payload.travelEndDate,
    totalDays: Number(payload.totalDays),
    cabType: payload.cabType,
    guideLanguage: payload.guideLanguage || 'English',
    totalDistance: Number(payload.totalDistance || 0),
    estimatedTime: payload.estimatedTime || '0h',
    cabCharges: pricing.cabCharges,
    guideCharges: pricing.guideCharges,
    tourCharges: pricing.tourCharges,
    entryFees: pricing.entryFees,
    gst: pricing.gst,
    discount: pricing.discount,
    grandTotal: pricing.grandTotal,
    paymentStatus: 'pending',
    status: 'pending'
  });

  return booking;
}

async function listBookings(filter = {}, options = {}) {
  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 10;
  const sortBy = options.sortBy || 'createdAt';
  const sortOrder = options.sortOrder === 'desc' ? -1 : 1;

  const query = Booking.find(filter)
    .populate('traveller', 'name email')
    .populate('driver', 'name email')
    .populate('guide', 'name email')
    .populate('selectedTouristPlaces', 'name')
    .sort({ [sortBy]: sortOrder });

  const [total, bookings, stats] = await Promise.all([
    Booking.countDocuments(filter),
    query.skip((page - 1) * limit).limit(limit).lean(),
    Booking.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalSpent: { $sum: '$grandTotal' },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          confirmed: { $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } }
        }
      }
    ])
  ]);

  const statistics = stats[0] || {
    totalBookings: 0,
    totalSpent: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0
  };

  return {
    data: bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    },
    statistics
  };
}

function buildBookingDetails(booking) {
  const timeline = [
    { label: 'Booking Created', date: booking.createdAt, status: 'created' },
    ...(booking.acceptedAt ? [{ label: 'Booking Accepted', date: booking.acceptedAt, status: 'accepted' }] : []),
    ...(booking.rejectedAt ? [{ label: 'Booking Rejected', date: booking.rejectedAt, status: 'rejected' }] : []),
    ...(booking.tourStartTime ? [{ label: 'Trip Started', date: booking.tourStartTime, status: 'started' }] : []),
    ...(booking.tourEndTime ? [{ label: 'Trip Completed', date: booking.tourEndTime, status: 'completed' }] : [])
  ];

  return {
    ...booking,
    travellerDetails: booking.traveller || null,
    driverDetails: booking.driver || null,
    guideDetails: booking.guide || null,
    selectedTouristPlaces: booking.selectedTouristPlaces || [],
    tripCost: {
      cabCharges: booking.cabCharges || 0,
      guideCharges: booking.guideCharges || 0,
      tourCharges: booking.tourCharges || 0,
      gst: booking.gst || 0,
      grandTotal: booking.grandTotal || 0
    },
    tripDuration: {
      totalDays: booking.totalDays || 0,
      travelStartDate: booking.travelStartDate,
      travelEndDate: booking.travelEndDate,
      estimatedTime: booking.estimatedTime || '0h',
      totalDistance: booking.totalDistance || 0
    },
    bookingTimeline: timeline,
    bookingStatus: booking.status,
    paymentStatus: booking.paymentStatus
  };
}

async function getBookingById(bookingId) {
  if (mongoose.connection.readyState !== 1) {
    const error = new Error('Database unavailable');
    error.statusCode = 503;
    throw error;
  }

  const booking = await Booking.findOne({ bookingId })
    .populate('traveller', 'name email phone profileImage preferredLanguage bio')
    .populate('driver', 'name email phone vehicleNumber vehicleType profilePhoto')
    .populate('guide', 'name email phone languages experience profileImage bio')
    .populate('selectedTouristPlaces', 'name location description image')
    .lean();

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  return buildBookingDetails(booking);
}

async function updateBooking(bookingId, payload) {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.paymentStatus === 'paid') {
    const error = new Error('Booking cannot be updated after payment is completed');
    error.statusCode = 409;
    throw error;
  }

  const formData = {
    ...booking.toObject(),
    ...payload,
    travelStartDate: payload.travelStartDate || booking.travelStartDate,
    travelEndDate: payload.travelEndDate || booking.travelEndDate,
    totalDays: payload.totalDays || booking.totalDays,
    selectedTouristPlaces: payload.selectedTouristPlaces || booking.selectedTouristPlaces,
    cabType: payload.cabType || booking.cabType,
    driver: payload.driver || booking.driver,
    guide: payload.guide || booking.guide,
    cabCharges: payload.cabCharges || booking.cabCharges,
    guideCharges: payload.guideCharges || booking.guideCharges,
    tourCharges: payload.tourCharges || booking.tourCharges,
    gst: payload.gst || booking.gst
  };

  const validation = require('../validators/bookingValidator').validateBookingPayload(formData);

  if (!validation.success) {
    const error = new Error(validation.message);
    error.statusCode = 400;
    throw error;
  }

  const start = new Date(formData.travelStartDate);
  const end = new Date(formData.travelEndDate);
  const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
  const totalDistance = Number(formData.totalDistance || 0);
  const pricing = buildBookingSummary({
    cabCharges: formData.cabCharges,
    guideCharges: formData.guideCharges,
    tourCharges: formData.tourCharges,
    gst: formData.gst
  });

  Object.assign(booking, {
    ...validation.data,
    travelStartDate: formData.travelStartDate,
    travelEndDate: formData.travelEndDate,
    totalDays,
    totalDistance,
    cabCharges: pricing.cabCharges,
    guideCharges: pricing.guideCharges,
    tourCharges: pricing.tourCharges,
    entryFees: pricing.entryFees,
    gst: pricing.gst,
    discount: pricing.discount,
    grandTotal: pricing.grandTotal
  });

  await booking.save();
  return booking;
}

async function assignDriverToBooking(bookingId, driverId) {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  const driver = await Driver.findById(driverId);
  if (!driver) {
    const error = new Error('Driver not found');
    error.statusCode = 404;
    throw error;
  }

  if (!driver.availability) {
    const error = new Error('Driver is unavailable');
    error.statusCode = 409;
    throw error;
  }

  booking.driver = driver._id;
  if (booking.status === 'pending') {
    booking.status = 'driver-assigned';
  }
  await booking.save();
  return booking;
}

async function assignGuideToBooking(bookingId, guideId) {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  const guide = await Guide.findById(guideId);
  if (!guide) {
    const error = new Error('Guide not found');
    error.statusCode = 404;
    throw error;
  }

  if (!guide.availability) {
    const error = new Error('Guide is unavailable');
    error.statusCode = 409;
    throw error;
  }

  booking.guide = guide._id;
  if (booking.status === 'driver-assigned' || booking.status === 'pending') {
    booking.status = 'guide-assigned';
  }
  await booking.save();
  return booking;
}

async function removeDriverFromBooking(bookingId) {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  booking.driver = null;
  if (booking.status === 'driver-assigned' || booking.status === 'guide-assigned' || booking.status === 'payment-pending' || booking.status === 'payment-successful' || booking.status === 'confirmed') {
    booking.status = 'pending';
  }
  await booking.save();
  return booking;
}

async function removeGuideFromBooking(bookingId) {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  booking.guide = null;
  if (booking.status === 'guide-assigned' || booking.status === 'payment-pending' || booking.status === 'payment-successful' || booking.status === 'confirmed') {
    booking.status = booking.driver ? 'driver-assigned' : 'pending';
  }
  await booking.save();
  return booking;
}

async function cancelBooking(bookingId, travellerId) {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  if (booking.traveller.toString() !== travellerId.toString()) {
    const error = new Error('Only the traveller who created the booking can cancel it');
    error.statusCode = 403;
    throw error;
  }

  if (booking.tripStatus === 'in-progress' || booking.status === 'completed' || booking.status === 'cancelled') {
    const error = new Error('Booking cannot be cancelled after the trip has started');
    error.statusCode = 409;
    throw error;
  }

  booking.status = 'cancelled';
  booking.tripStatus = 'not-started';
  booking.cancelledAt = new Date();
  await booking.save();

  const recipients = [];
  if (booking.driver) recipients.push({ model: Driver, id: booking.driver });
  if (booking.guide) recipients.push({ model: Guide, id: booking.guide });
  recipients.push({ model: Traveller, id: booking.traveller });
  recipients.push({ model: Traveller, id: null, role: 'admin' });

  const notificationPayloads = recipients.map((recipient) => ({
    traveller: recipient.id && recipient.id.toString ? recipient.id : undefined,
    title: 'Booking Cancelled',
    message: `Booking ${booking.bookingId} was cancelled by the traveller.`,
    type: 'booking',
    metadata: { bookingId: booking.bookingId }
  }));

  const notifications = await Promise.all(notificationPayloads.map((payload) => Notification.create(payload)));

  return {
    cancelled: true,
    booking,
    notifications: notifications.length
  };
}

module.exports = {
  createBooking,
  listBookings,
  getBookingById,
  buildBookingDetails,
  updateBooking,
  cancelBooking,
  assignDriverToBooking,
  assignGuideToBooking,
  removeDriverFromBooking,
  removeGuideFromBooking,
  updateBookingStatus,
  validateBookingStatusTransition
};
