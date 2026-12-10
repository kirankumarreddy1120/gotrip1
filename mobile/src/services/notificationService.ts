import api from './api';

export const notificationService = {
  registerPushToken: async (pushToken: string) => api.post('/push-tokens', { pushToken }),
};
