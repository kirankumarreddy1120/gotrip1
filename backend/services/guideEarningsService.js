const { Booking } = require('../models');

function buildDateRange(startDate, endDate) {
  const range = {};

  if (startDate) {
    range.$gte = new Date(startDate);
  }

  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }

  return Object.keys(range).length > 0 ? range : undefined;
}

async function getGuideEarnings(userId, query = {}) {
  const { startDate, endDate } = query.filters || {};
  const dateRange = buildDateRange(startDate, endDate);

  const filters = { guide: userId };
  if (dateRange) {
    filters.travelDate = dateRange;
  }

  const bookings = await Booking.find(filters).sort({ travelDate: -1 }).lean();

  const completedBookings = bookings.filter((booking) => booking.status === 'completed');
  const pendingPayments = bookings.filter((booking) => booking.paymentStatus === 'pending' && booking.status === 'completed').length;

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const dailyEarnings = completedBookings.filter((booking) => {
    const bookingDate = new Date(booking.travelDate);
    return bookingDate >= startOfDay && bookingDate < endOfDay;
  }).reduce((sum, booking) => sum + Number(booking.totalCost || 0), 0);

  const weeklyEarnings = completedBookings.filter((booking) => {
    const bookingDate = new Date(booking.travelDate);
    return bookingDate >= startOfWeek && bookingDate <= endOfWeek;
  }).reduce((sum, booking) => sum + Number(booking.totalCost || 0), 0);

  const monthlyEarnings = completedBookings.filter((booking) => {
    const bookingDate = new Date(booking.travelDate);
    return bookingDate >= startOfMonth && bookingDate <= endOfMonth;
  }).reduce((sum, booking) => sum + Number(booking.totalCost || 0), 0);

  const totalEarnings = completedBookings.reduce((sum, booking) => sum + Number(booking.totalCost || 0), 0);

  return {
    summary: {
      dailyEarnings,
      weeklyEarnings,
      monthlyEarnings,
      completedTours: completedBookings.length,
      pendingPayments,
      totalEarnings
    },
    history: completedBookings.map((booking) => ({
      id: booking._id,
      bookingId: booking.bookingId,
      travelDate: booking.travelDate,
      amount: Number(booking.totalCost || 0),
      paymentStatus: booking.paymentStatus,
      status: booking.status
    }))
  };
}

async function getGuideEarningsHistory(userId, query = {}) {
  const { startDate, endDate } = query.filters || {};
  const dateRange = buildDateRange(startDate, endDate);

  const filters = { guide: userId };
  if (dateRange) {
    filters.travelDate = dateRange;
  }

  const page = query.pagination?.page || 1;
  const limit = query.pagination?.limit || 10;

  const [total, bookings] = await Promise.all([
    Booking.countDocuments(filters),
    Booking.find(filters)
      .sort({ travelDate: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
  ]);

  return {
    data: bookings.map((booking) => ({
      id: booking._id,
      bookingId: booking.bookingId,
      travelDate: booking.travelDate,
      amount: Number(booking.totalCost || 0),
      status: booking.status,
      paymentStatus: booking.paymentStatus
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

module.exports = {
  getGuideEarnings,
  getGuideEarningsHistory
};
