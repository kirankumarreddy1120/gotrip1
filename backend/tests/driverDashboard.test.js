const test = require('node:test');
const assert = require('node:assert/strict');
const { buildDriverDashboard } = require('../services/driverDashboardService');
const { Driver, Booking, Notification } = require('../models');

test('buildDriverDashboard returns summary counts and metrics', async () => {
  const originalDriverFindById = Driver.findById;
  const originalBookingFind = Booking.find;
  const originalNotificationFind = Notification.find;

  Driver.findById = () => ({
    select: () => ({
      lean: async () => ({ availability: true, rating: 4.5 })
    })
  });

  Booking.find = () => ({
    lean: async () => [
      { travelDate: new Date(), status: 'confirmed', totalCost: 100 },
      { travelDate: new Date(new Date().getTime() + 86400000), status: 'confirmed', totalCost: 100 },
      { travelDate: new Date(new Date().getTime() - 86400000), status: 'completed', totalCost: 50 },
      { travelDate: new Date(new Date().getTime() - 86400000), status: 'cancelled', totalCost: 0 }
    ]
  });

  Notification.find = () => ({
    sort: () => ({
      limit: () => ({
        lean: async () => [{ _id: 'notif-1', title: 'Trip update', message: 'Ready', isRead: false }]
      })
    })
  });

  try {
    const dashboard = await buildDriverDashboard('driver-1');

    assert.equal(dashboard.todaysTrips, 1);
    assert.equal(dashboard.upcomingTrips, 1);
    assert.equal(dashboard.completedTrips, 1);
    assert.equal(dashboard.cancelledTrips, 1);
    assert.equal(dashboard.totalEarnings, 50);
    assert.equal(dashboard.averageRating, 4.5);
    assert.equal(dashboard.availabilityStatus, 'online');
    assert.ok(Array.isArray(dashboard.recentNotifications));
  } finally {
    Driver.findById = originalDriverFindById;
    Booking.find = originalBookingFind;
    Notification.find = originalNotificationFind;
  }
});
