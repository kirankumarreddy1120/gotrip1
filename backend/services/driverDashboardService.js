const { Booking, Driver, Notification } = require('../models');

async function buildDriverDashboard(userId) {
  const [driver, bookings, notifications] = await Promise.all([
    Driver.findById(userId).select('availability rating').lean(),
    Booking.find({ cab: userId }).lean(),
    Notification.find({ traveller: userId }).sort({ createdAt: -1 }).limit(5).lean()
  ]);

  if (!driver) {
    const error = new Error('Driver not found');
    error.statusCode = 404;
    throw error;
  }

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const todaysTrips = bookings.filter((booking) => {
    const travelDate = new Date(booking.travelDate);
    return travelDate >= startOfDay && travelDate < endOfDay;
  }).length;

  const upcomingTrips = bookings.filter((booking) => booking.status === 'confirmed' && new Date(booking.travelDate) > now).length;
  const completedTrips = bookings.filter((booking) => booking.status === 'completed').length;
  const cancelledTrips = bookings.filter((booking) => booking.status === 'cancelled').length;
  const totalEarnings = bookings.reduce((sum, booking) => (booking.status === 'completed' ? sum + Number(booking.totalCost || 0) : sum), 0);
  const averageRating = Number(driver.rating || 0);
  const availabilityStatus = driver.availability ? 'online' : 'offline';

  return {
    todaysTrips,
    upcomingTrips,
    completedTrips,
    cancelledTrips,
    totalEarnings,
    averageRating,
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
  buildDriverDashboard
};
