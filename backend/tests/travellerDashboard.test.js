const test = require('node:test');
const assert = require('node:assert/strict');
const { getTravellerDashboard } = require('../services/travellerDashboardService');
const { Traveller, TripPlan, Booking } = require('../models');

test('getTravellerDashboard returns summary fields for a traveller', async () => {
  const originalFindById = Traveller.findById;
  const originalTripPlanFind = TripPlan.find;
  const originalBookingFind = Booking.find;

  Traveller.findById = () => ({
    select: () => ({
      lean: async () => ({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        phone: '9876543210',
        profileImage: 'https://img.example/profile.jpg',
        preferredLanguage: 'English',
        bio: 'Explorer',
        wishlist: [{ id: '1' }],
        notifications: [{ message: 'Trip ready' }],
        role: 'traveller'
      })
    })
  });

  TripPlan.find = () => ({
    sort: () => ({
      limit: () => ({
        lean: async () => [{ destination: 'Paris' }]
      })
    })
  });

  Booking.find = () => ({
    sort: () => ({
      limit: () => ({
        lean: async () => [{ id: 'booking-1' }]
      })
    })
  });

  try {
    const result = await getTravellerDashboard('000000000000000000000000');

    assert.equal(result.profileSummary.role, 'traveller');
    assert.ok(Array.isArray(result.upcomingTrips));
    assert.ok(Array.isArray(result.recentTrips));
    assert.equal(result.wishlistCount, 1);
    assert.equal(result.totalBookings, 1);
  } finally {
    Traveller.findById = originalFindById;
    TripPlan.find = originalTripPlanFind;
    Booking.find = originalBookingFind;
  }
});
