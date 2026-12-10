import apiService from '../services/apiService';

export interface AppNotification {
  _id?: string;
  id?: string;
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error' | string;
  createdAt?: string;
  isRead?: boolean;
  metadata?: Record<string, unknown>;
}

export const notificationService = {
  async getNotifications() {
    return apiService.get<{ success: boolean; data?: AppNotification[]; unreadCount?: number }>('/traveller/notifications');
  },

  async markAsRead(id: string) {
    return apiService.put<{ success: boolean; data?: AppNotification }>(`/traveller/notifications/${id}/read`);
  },

  async dismissNotification(id: string) {
    return apiService.del<{ success: boolean; data?: { deleted: boolean } }>(`/traveller/notifications/${id}`);
  }
};

export default notificationService;
