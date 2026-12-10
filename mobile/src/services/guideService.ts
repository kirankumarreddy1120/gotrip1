import api from './api';

export interface GuideDashboardResponse {
  success: boolean;
  data: Record<string, unknown>;
}

export const guideService = {
  getDashboard: async () => api.get<GuideDashboardResponse>('/guide/dashboard'),
  getProfile: async () => api.get('/guide/profile'),
  getTourRequests: async (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
    api.get('/guide/tour-requests', { params }),
  acceptRequest: async (bookingId: string) => api.put(`/guide/request/${bookingId}/accept`),
  rejectRequest: async (bookingId: string) => api.put(`/guide/request/${bookingId}/reject`),
  updateAvailability: async (payload: Record<string, unknown>) => api.put('/guide/availability', payload),
  getEarnings: async () => api.get('/guide/earnings'),
  getNotifications: async () => api.get('/guide/notifications'),
  markNotificationRead: async (id: string) => api.put(`/guide/notifications/${id}/read`),
  deleteNotification: async (id: string) => api.delete(`/guide/notifications/${id}`),
  startTour: async (bookingId: string) => api.put(`/guide/tour/${bookingId}/start`),
  completeTour: async (bookingId: string) => api.put(`/guide/tour/${bookingId}/complete`)
};
