import api from './api';

export interface DriverDashboardResponse {
  success: boolean;
  data: Record<string, unknown>;
}

export const driverService = {
  getDashboard: async () => api.get<DriverDashboardResponse>('/driver/dashboard'),
  getProfile: async () => api.get('/driver/profile'),
  getRideRequests: async (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
    api.get('/driver/ride-requests', { params }),
  acceptRequest: async (bookingId: string) => api.put(`/driver/ride/${bookingId}/accept`),
  rejectRequest: async (bookingId: string) => api.put(`/driver/ride/${bookingId}/reject`),
  startTrip: async (bookingId: string) => api.put(`/driver/trip/${bookingId}/start`),
  completeTrip: async (bookingId: string) => api.put(`/driver/trip/${bookingId}/complete`),
  updateAvailability: async (payload: Record<string, unknown>) => api.put('/driver/availability', payload),
  getEarnings: async () => api.get('/driver/earnings'),
  getNotifications: async () => api.get('/driver/notifications'),
  markNotificationRead: async (id: string) => api.put(`/driver/notifications/${id}/read`),
  deleteNotification: async (id: string) => api.delete(`/driver/notifications/${id}`)
};
