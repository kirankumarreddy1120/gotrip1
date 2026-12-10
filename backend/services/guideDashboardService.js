const { Booking, Guide, Notification } = require('../models');

async function buildGuideDashboard(userId) {
  const [guide, bookings, notifications] = await Promise.all([
    Guide.findById(userId).select('availability rating languages').lean(),
    Booking.find({ guide: userId }).lean(),
    Notification.find({ traveller: userId }).sort({ createdAt: -1 }).limit(5).lean()
  ]);

  if (!guide) {
    const error = new Error('Guide not found');
    error.statusCode = 404;
    throw error;
  }

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const todaysTours = bookings.filter((booking) => {
    const travelDate = new Date(booking.travelDate);
    return travelDate >= startOfDay && travelDate < endOfDay;
  }).length;

  const upcomingTours = bookings.filter((booking) => booking.status === 'confirmed' && new Date(booking.travelDate) > now).length;
  const completedTours = bookings.filter((booking) => booking.status === 'completed').length;
  const cancelledTours = bookings.filter((booking) => booking.status === 'cancelled').length;
  const averageRating = Number(guide.rating || 0);
  const totalEarnings = bookings.reduce((sum, booking) => (booking.status === 'completed' ? sum + Number(booking.totalCost || 0) : sum), 0);
  const availableLanguages = Array.isArray(guide.languages) ? guide.languages : [];
  const availabilityStatus = guide.availability ? 'available' : 'unavailable';

  return {
    todaysTours,
    upcomingTours,
    completedTours,
    cancelledTours,
    averageRating,
    totalEarnings,
    availableLanguages,
    availabilityStatus,
    recentNotifications: notifications.map((notification) => ({
      id: notification._id,
      title: notification.title,
      message: notification.message,
      isRead: notification.isRead
    }))
  };
}

module.exports = {
  buildGuideDashboard
};
