import apiClient from '../lib/apiClient';

export const authService = {
  login: async (email: string, password: string) => apiClient.post('/auth/login', { email, password }),
  register: async (payload: Record<string, unknown>) => apiClient.post('/auth/register/traveller', payload),
  refresh: async (refreshToken: string) => apiClient.post('/auth/refresh', { refreshToken }),
  me: async () => apiClient.get('/auth/me')
};
