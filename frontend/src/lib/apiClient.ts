import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { appConfig } from '../config/env';
import { clearAuthState, getAccessToken, getRefreshToken, setAuthState } from './authStorage';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface ApiErrorShape {
  message?: string;
  error?: {
    message?: string;
    errors?: Record<string, string[]>;
  };
  errors?: Record<string, string[]>;
}

function isApiError(error: unknown): error is AxiosError<ApiErrorShape> {
  return axios.isAxiosError(error);
}

function getErrorMessage(error: unknown) {
  if (isApiError(error)) {
    return error.response?.data?.error?.message || error.response?.data?.message || error.message || 'Something went wrong.';
  }

  return 'Something went wrong.';
}

const apiClient = axios.create({
  baseURL: appConfig.apiUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorShape>) => {
    const status = error.response?.status;
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        clearAuthState();
        if (typeof window !== 'undefined') {
          window.location.assign('/login');
        }
        return Promise.reject(error);
      }

      try {
        const response = await apiClient.post('/auth/refresh', { refreshToken });
        const accessToken = response.data?.data?.accessToken || response.data?.accessToken;
        const nextRefreshToken = response.data?.data?.refreshToken || response.data?.refreshToken || refreshToken;

        setAuthState(null, accessToken, nextRefreshToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        return apiClient(originalRequest as AxiosRequestConfig);
      } catch (refreshError) {
        clearAuthState();
        if (typeof window !== 'undefined') {
          window.location.assign('/login');
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export { apiClient, getErrorMessage };
export default apiClient;
