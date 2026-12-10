import axios from 'axios';
import { appConfig } from '../config/env';

const api = axios.create({
  baseURL: appConfig.apiUrl,
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gotrip_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const originalRequest = error?.config;

    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('gotrip_refresh_token');
      if (!refreshToken) {
        localStorage.removeItem('gotrip_token');
        localStorage.removeItem('gotrip_refresh_token');
        localStorage.removeItem('gotrip_user');
        window.location.assign('/login');
        return Promise.reject(error);
      }

      try {
        const response = await api.post('/auth/refresh', { refreshToken });
        const { accessToken, refreshToken: nextRefreshToken } = response.data;
        localStorage.setItem('gotrip_token', accessToken);
        localStorage.setItem('gotrip_refresh_token', nextRefreshToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('gotrip_token');
        localStorage.removeItem('gotrip_refresh_token');
        localStorage.removeItem('gotrip_user');
        window.location.assign('/login');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
