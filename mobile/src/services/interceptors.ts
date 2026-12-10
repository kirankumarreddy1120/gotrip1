import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { getAccessToken, getRefreshToken, saveAccessToken, saveRefreshToken, clearAuthStorage } from '../utils/storage';

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null, token?: string) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
      return;
    }

    if (token) {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};

export const setupJwtInterceptor = (api: AxiosInstance) => {
  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (!error.response) {
        return Promise.reject(error);
      }

      if (error.response.status === 401) {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (originalRequest._retry) {
          return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
          const refreshToken = await getRefreshToken();
          if (!refreshToken) {
            return Promise.reject(error);
          }

          const refreshResponse = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
            refreshToken
          });

          const nextAccessToken = refreshResponse.data?.data?.accessToken || refreshResponse.data?.accessToken;
          if (!nextAccessToken) {
            return Promise.reject(error);
          }

          await saveAccessToken(nextAccessToken);

          if (refreshResponse.data?.data?.refreshToken || refreshResponse.data?.refreshToken) {
            await saveRefreshToken(refreshResponse.data.data.refreshToken || refreshResponse.data.refreshToken);
          }

          originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          await clearAuthStorage();
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );
};

export const setupRefreshTokenInterceptor = (api: AxiosInstance) => {
  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (!error.response) {
        return Promise.reject(error);
      }

      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      if (error.response.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({
              resolve: (token) => resolve(api({ ...originalRequest, headers: { ...originalRequest.headers, Authorization: `Bearer ${token}` } })),
              reject
            });
          });
        }

        isRefreshing = true;
        originalRequest._retry = true;

        try {
          const refreshToken = await getRefreshToken();
          if (!refreshToken) {
            throw new Error('Missing refresh token');
          }

          const refreshResponse = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
            refreshToken
          });

          const accessToken = refreshResponse.data?.data?.accessToken || refreshResponse.data?.accessToken;
          if (!accessToken) {
            throw new Error('No access token returned from refresh');
          }

          await saveAccessToken(accessToken);
          const newRefreshToken = refreshResponse.data?.data?.refreshToken || refreshResponse.data?.refreshToken;
          if (newRefreshToken) {
            await saveRefreshToken(newRefreshToken);
          }

          processQueue(null, accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError as Error);
          await clearAuthStorage();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );
};
