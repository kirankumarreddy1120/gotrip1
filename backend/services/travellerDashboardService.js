const { Traveller, TripPlan, Booking } = require('../models');

async function getTravellerDashboard(userId) {
  const traveller = await Traveller.findById(userId)
    .select('name email phone profileImage preferredLanguage bio wishlist bookings notifications role')
    .lean();

  if (!traveller) {
    const error = new Error('Traveller not found');
    error.statusCode = 404;
    throw error;
  }

  const [upcomingTrips, recentTrips, bookings] = await Promise.all([
    TripPlan.find({ traveller: userId }).sort({ createdAt: -1 }).limit(3).lean(),
    TripPlan.find({ traveller: userId }).sort({ createdAt: -1 }).limit(3).lean(),
    Booking.find({ traveller: userId }).sort({ createdAt: -1 }).limit(5).lean()
  ]);

  return {
    upcomingTrips,
    recentTrips,
    wishlistCount: traveller.wishlist?.length || 0,
    totalBookings: bookings.length,
    notifications: traveller.notifications || [],
    profileSummary: {
      name: traveller.name,
      email: traveller.email,
      phone: traveller.phone,
      profileImage: traveller.profileImage,
      preferredLanguage: traveller.preferredLanguage,
      bio: traveller.bio,
      role: traveller.role
    }
  };
}

module.exports = {
  getTravellerDashboard
};
