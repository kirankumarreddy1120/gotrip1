import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { appConfig } from '../config/env';

export const apiClient = axios.create({
  baseURL: appConfig.apiUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('gotrip_token');

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean });

    if (status === 401 && originalRequest && !originalRequest._retry) {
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
        const response = await apiClient.post('/auth/refresh', { refreshToken });
        const accessToken = response.data?.accessToken;
        const nextRefreshToken = response.data?.refreshToken ?? refreshToken;

        localStorage.setItem('gotrip_token', accessToken);
        localStorage.setItem('gotrip_refresh_token', nextRefreshToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        return apiClient(originalRequest);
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

export default apiClient;
