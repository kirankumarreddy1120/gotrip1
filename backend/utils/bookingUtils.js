function generateBookingId() {
  const prefix = 'BK';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

function buildBookingSummary(payload = {}) {
  const cabCharges = Number(payload.cabCharges || 0);
  const guideCharges = Number(payload.guideCharges || 0);
  const tourCharges = Number(payload.tourCharges || 0);
  const entryFees = Number(payload.entryFees || 0);
  const gst = Number(payload.gst || 0);
  const discount = Number(payload.discount || 0);
  const selectedTouristPlaces = Array.isArray(payload.selectedTouristPlaces)
    ? payload.selectedTouristPlaces.filter(Boolean)
    : [];
  const totalTouristPlaces = selectedTouristPlaces.length;
  const totalDistance = Number(payload.totalDistance || 0);
  const estimatedTravelTime = payload.estimatedTime || '0h';
  const travelDays = Number(payload.totalDays || 0);

  const subtotal = cabCharges + guideCharges + tourCharges + entryFees;
  const taxAmount = Math.max(0, gst);
  const discountAmount = Math.max(0, discount);
  const grandTotal = Math.max(0, subtotal + taxAmount - discountAmount);

  return {
    totalTouristPlaces,
    totalDistance,
    estimatedTravelTime,
    travelDays,
    cabCharges,
    guideCharges,
    tourCharges,
    entryFees,
    gst: taxAmount,
    discount: discountAmount,
    grandTotal
  };
}

function buildBookingDashboardStats(role, bookings = [], userId = null) {
  const records = Array.isArray(bookings) ? bookings : [];

  if (role === 'traveller') {
    const upcomingTrips = records.filter((booking) => !['trip-completed', 'completed', 'cancelled', 'archived'].includes(booking.status) && (booking.status === 'confirmed' || booking.status === 'driver-assigned' || booking.status === 'guide-assigned' || booking.status === 'payment-pending' || booking.status === 'payment-successful' || booking.status === 'trip-started')).length;
    const completedTrips = records.filter((booking) => booking.status === 'trip-completed' || booking.status === 'completed' || booking.status === 'archived').length;
    const cancelledTrips = records.filter((booking) => booking.status === 'cancelled').length;
    const totalSpending = records.reduce((sum, booking) => (booking.paymentStatus === 'paid' ? sum + Number(booking.grandTotal || 0) : sum), 0);

    return {
      upcomingTrips,
      completedTrips,
      cancelledTrips,
      totalSpending
    };
  }

  if (role === 'driver') {
    const assignedTrips = records.filter((booking) => booking.driver === userId || booking.status === 'driver-assigned' || booking.status === 'guide-assigned' || booking.status === 'payment-pending' || booking.status === 'payment-successful').length;
    const completedTrips = records.filter((booking) => booking.status === 'trip-completed' || booking.status === 'completed').length;
    const earnings = records.reduce((sum, booking) => (booking.status === 'trip-completed' || booking.status === 'completed' ? sum + Number(booking.grandTotal || 0) : sum), 0);

    return {
      assignedTrips,
      completedTrips,
      earnings
    };
  }

  if (role === 'guide') {
    const assignedTours = records.filter((booking) => booking.guide === userId || booking.status === 'guide-assigned' || booking.status === 'payment-pending' || booking.status === 'payment-successful').length;
    const completedTours = records.filter((booking) => booking.status === 'trip-completed' || booking.status === 'completed').length;
    const earnings = records.reduce((sum, booking) => (booking.status === 'trip-completed' || booking.status === 'completed' ? sum + Number(booking.grandTotal || 0) : sum), 0);

    return {
      assignedTours,
      completedTours,
      earnings
    };
  }

  const totalBookings = records.length;
  const revenue = records.reduce((sum, booking) => (booking.paymentStatus === 'paid' ? sum + Number(booking.grandTotal || 0) : sum), 0);
  const cancelledBookings = records.filter((booking) => booking.status === 'cancelled').length;
  const pendingBookings = records.filter((booking) => booking.status === 'pending' || booking.status === 'driver-assigned' || booking.status === 'guide-assigned').length;

  return {
    totalBookings,
    revenue,
    cancelledBookings,
    pendingBookings
  };
}

function buildBookingAnalytics(bookings = []) {
  const records = Array.isArray(bookings) ? bookings : [];
  const totalBookings = records.length;
  const cancelledBookings = records.filter((booking) => booking.status === 'cancelled').length;
  const cancellationRate = totalBookings > 0 ? Number(((cancelledBookings / totalBookings) * 100).toFixed(2)) : 0;

  const destinationCounts = records.reduce((acc, booking) => {
    const destination = booking.destination || 'Unknown';
    acc[destination] = (acc[destination] || 0) + 1;
    return acc;
  }, {});

  const guideCounts = records.reduce((acc, booking) => {
    const guide = booking.guide || 'Unassigned';
    acc[guide] = (acc[guide] || 0) + 1;
    return acc;
  }, {});

  const driverCounts = records.reduce((acc, booking) => {
    const driver = booking.driver || 'Unassigned';
    acc[driver] = (acc[driver] || 0) + 1;
    return acc;
  }, {});

  const successfulBookings = records.filter((booking) => booking.paymentStatus === 'paid' || ['confirmed', 'payment-successful', 'trip-started', 'trip-completed', 'archived'].includes(booking.status));
  const monthlyRevenue = successfulBookings.reduce((sum, booking) => sum + Number(booking.grandTotal || 0), 0);
  const averageBookingValue = totalBookings > 0 ? Number((records.reduce((sum, booking) => sum + Number(booking.grandTotal || 0), 0) / totalBookings).toFixed(2)) : 0;

  const durationValues = records
    .map((booking) => Number(booking.totalDays || 0))
    .filter((value) => Number.isFinite(value) && value > 0);
  const averageTripDuration = durationValues.length > 0 ? Number((durationValues.reduce((sum, value) => sum + value, 0) / durationValues.length).toFixed(2)) : 0;

  const monthlyBookings = totalBookings;

  return {
    mostVisitedDestination: Object.entries(destinationCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A',
    mostBookedGuide: Object.entries(guideCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A',
    mostBookedDriver: Object.entries(driverCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A',
    monthlyRevenue,
    monthlyBookings,
    cancellationRate,
    averageTripDuration,
    averageBookingValue
  };
}

module.exports = {
  generateBookingId,
  buildBookingSummary,
  buildBookingDashboardStats,
  buildBookingAnalytics
};
