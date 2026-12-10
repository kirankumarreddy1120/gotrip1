import axios from 'axios';
import { API_BASE_URL } from '../constants/config';
import { getAccessToken } from '../utils/storage';
import { setupJwtInterceptor, setupRefreshTokenInterceptor } from './interceptors';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

setupJwtInterceptor(api);
setupRefreshTokenInterceptor(api);

export default api;
