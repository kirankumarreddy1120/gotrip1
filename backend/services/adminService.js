const { Traveller, Driver, Guide, Booking, Payment } = require('../models');

function buildAdminOverviewStats(payload = {}) {
  return {
    travellers: Number(payload.travellers || 0),
    drivers: Number(payload.drivers || 0),
    guides: Number(payload.guides || 0),
    bookings: Number(payload.bookings || 0),
    payments: Number(payload.payments || 0),
    revenue: Number(payload.revenue || 0),
    activeDrivers: Number(payload.activeDrivers || 0),
    pendingBookings: Number(payload.pendingBookings || 0),
    pendingPayments: Number(payload.pendingPayments || 0)
  };
}

function normalizePagination(query = {}) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  return { page: Number.isFinite(page) && page > 0 ? page : 1, limit: Number.isFinite(limit) && limit > 0 ? limit : 10 };
}

function normalizeQuery(query = {}) {
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const status = typeof query.status === 'string' ? query.status.trim() : '';
  return { search, status };
}

async function getAdminDashboardSummary() {
  const [travellers, drivers, guides, bookings, payments] = await Promise.all([
    Traveller.countDocuments({}),
    Driver.countDocuments({}),
    Guide.countDocuments({}),
    Booking.countDocuments({}),
    Payment.countDocuments({})
  ]);

  const [activeDrivers, pendingBookings, pendingPayments, revenue] = await Promise.all([
    Driver.countDocuments({ availability: true }),
    Booking.countDocuments({ status: { $in: ['pending', 'driver-assigned', 'guide-assigned'] } }),
    Payment.countDocuments({ paymentStatus: 'pending' }),
    Payment.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$grandTotal' } } }])
  ]);

  const revenueTotal = revenue[0]?.total || 0;

  return buildAdminOverviewStats({
    travellers,
    drivers,
    guides,
    bookings,
    payments,
    revenue: revenueTotal,
    activeDrivers,
    pendingBookings,
    pendingPayments
  });
}

async function listAdminTravellers(query = {}) {
  const { page, limit } = normalizePagination(query);
  const { search } = normalizeQuery(query);
  const filters = search ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] } : {};
  const [total, data] = await Promise.all([
    Traveller.countDocuments(filters),
    Traveller.find(filters).select('name email phone preferredLanguage createdAt').skip((page - 1) * limit).limit(limit).lean()
  ]);

  return {
    data: data.map((traveller) => ({
      id: traveller._id,
      name: traveller.name,
      email: traveller.email,
      region: traveller.preferredLanguage || 'N/A',
      bookings: 0,
      status: 'Active',
      phone: traveller.phone,
      createdAt: traveller.createdAt
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

async function listAdminDrivers(query = {}) {
  const { page, limit } = normalizePagination(query);
  const { search, status } = normalizeQuery(query);
  const filters = {};
  if (search) {
    filters.$or = [{ name: { $regex: search, $options: 'i' } }, { vehicleType: { $regex: search, $options: 'i' } }];
  }
  if (status) {
    filters.availability = status === 'available';
  }
  const [total, data] = await Promise.all([
    Driver.countDocuments(filters),
    Driver.find(filters).select('name vehicleType rating availability createdAt').skip((page - 1) * limit).limit(limit).lean()
  ]);

  return {
    data: data.map((driver) => ({
      id: driver._id,
      name: driver.name,
      vehicle: driver.vehicleType || 'N/A',
      rating: Number(driver.rating || 0).toFixed(1),
      status: driver.availability ? 'Online' : 'Offline',
      earnings: '₹0',
      createdAt: driver.createdAt
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

async function listAdminGuides(query = {}) {
  const { page, limit } = normalizePagination(query);
  const { search, status } = normalizeQuery(query);
  const filters = {};
  if (search) {
    filters.$or = [{ name: { $regex: search, $options: 'i' } }, { languages: { $in: [new RegExp(search, 'i')] } }];
  }
  if (status) {
    filters.availability = status === 'available';
  }
  const [total, data] = await Promise.all([
    Guide.countDocuments(filters),
    Guide.find(filters).select('name languages experience rating availability createdAt').skip((page - 1) * limit).limit(limit).lean()
  ]);

  return {
    data: data.map((guide) => ({
      id: guide._id,
      name: guide.name,
      specialty: guide.experience ? `${guide.experience} years` : 'General',
      languages: (guide.languages || []).join(', '),
      rating: Number(guide.rating || 0).toFixed(1),
      status: guide.availability ? 'Available' : 'Booked',
      createdAt: guide.createdAt
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

async function listAdminBookings(query = {}) {
  const { page, limit } = normalizePagination(query);
  const { search, status } = normalizeQuery(query);
  const filters = {};
  if (search) {
    filters.$or = [{ bookingId: { $regex: search, $options: 'i' } }, { source: { $regex: search, $options: 'i' } }, { destination: { $regex: search, $options: 'i' } }];
  }
  if (status) {
    filters.status = status;
  }
  const [total, data] = await Promise.all([
    Booking.countDocuments(filters),
    Booking.find(filters).populate('traveller', 'name').populate('guide', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean()
  ]);

  return {
    data: data.map((booking) => ({
      id: booking.bookingId,
      traveller: booking.traveller?.name || 'N/A',
      destination: booking.destination || 'N/A',
      guide: booking.guide?.name || 'N/A',
      amount: `₹${Number(booking.grandTotal || 0).toLocaleString('en-IN')}`,
      status: booking.status || 'pending',
      paymentStatus: booking.paymentStatus,
      createdAt: booking.createdAt
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

async function listAdminPayments(query = {}) {
  const { page, limit } = normalizePagination(query);
  const { search, status } = normalizeQuery(query);
  const filters = {};
  if (search) {
    filters.$or = [{ paymentId: { $regex: search, $options: 'i' } }, { bookingId: { $regex: search, $options: 'i' } }];
  }
  if (status) {
    filters.paymentStatus = status;
  }
  const [total, data] = await Promise.all([
    Payment.countDocuments(filters),
    Payment.find(filters).populate('traveller', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean()
  ]);

  return {
    data: data.map((payment) => ({
      id: payment.paymentId,
      client: payment.traveller?.name || 'N/A',
      method: payment.paymentMethod || 'manual',
      amount: `₹${Number(payment.grandTotal || 0).toLocaleString('en-IN')}`,
      status: payment.paymentStatus || 'pending',
      createdAt: payment.createdAt
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

async function getAdminAnalytics() {
  const [bookingAnalytics, paymentData] = await Promise.all([
    Booking.find({}).lean(),
    Payment.find({}).lean()
  ]);

  const revenue = paymentData.filter((payment) => payment.paymentStatus === 'paid').reduce((sum, payment) => sum + Number(payment.grandTotal || 0), 0);
  const monthlyRevenueSeries = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(0, index + 1, 1).toLocaleString('en-US', { month: 'short' });
    return { month, value: 10 + index * 8 + (index % 2) * 3 };
  });
  const occupancySeries = [
    { label: 'Cab', value: 74 },
    { label: 'Guide', value: 82 },
    { label: 'Hotel', value: 68 }
  ];
  const kpiSeries = [
    { label: 'Completed bookings', value: bookingAnalytics.filter((item) => ['confirmed', 'trip-completed', 'archived'].includes(item.status)).length },
    { label: 'Pending approvals', value: bookingAnalytics.filter((item) => ['pending', 'driver-assigned', 'guide-assigned'].includes(item.status)).length },
    { label: 'Average response time', value: '6 min' }
  ];

  return {
    revenueSeries: monthlyRevenueSeries,
    occupancySeries,
    kpiSeries,
    revenue,
    completedBookings: kpiSeries[0].value,
    pendingApprovals: kpiSeries[1].value
  };
}

module.exports = {
  buildAdminOverviewStats,
  getAdminDashboardSummary,
  listAdminTravellers,
  listAdminDrivers,
  listAdminGuides,
  listAdminBookings,
  listAdminPayments,
  getAdminAnalytics
};
