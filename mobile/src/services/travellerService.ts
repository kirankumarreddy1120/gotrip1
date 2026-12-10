import api from './api';

export interface TravellerDashboardResponse {
  success: boolean;
  data: {
    upcomingTrips?: Array<Record<string, unknown>>;
    recentTrips?: Array<Record<string, unknown>>;
    wishlistCount?: number;
    totalBookings?: number;
    notifications?: Array<Record<string, unknown>>;
    profileSummary?: Record<string, unknown>;
  };
}

export const travellerService = {
  getDashboard: async () => api.get<TravellerDashboardResponse>('/traveller/dashboard'),
  getProfile: async () => api.get('/traveller/profile'),
  getNotifications: async () => api.get('/traveller/notifications'),
  getBookings: async (params?: { limit?: number; page?: number }) => api.get('/bookings', { params }),
  getDestinations: async (params?: { limit?: number; page?: number }) => api.get('/traveller/destinations', { params }),
  getTouristPlaces: async (params?: { limit?: number; page?: number }) => api.get('/traveller/tourist-places', { params }),
  getWishlist: async () => api.get('/traveller/wishlist')
};
