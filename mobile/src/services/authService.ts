import api from './api';
import { LoginPayload, RegisterPayload } from '../types';

export const authService = {
  login: async (payload: LoginPayload) => {
    const response = await api.post('/auth/login', payload);
    return response.data;
  },
  register: async (payload: RegisterPayload) => {
    const role = payload.role || 'traveller';

    const common = {
      name: payload.name || `${payload.firstName || ''} ${payload.lastName || ''}`.trim() || undefined,
      email: payload.email,
      password: payload.password,
      phone: payload.phone
    };

    let body;
    if (role === 'driver') {
      body = {
        ...common,
        driverId: payload.driverId,
        licenseNumber: payload.licenseNumber,
        vehicleNumber: payload.vehicleNumber,
        vehicleType: payload.vehicleType
      };
    } else if (role === 'guide') {
      body = {
        ...common,
        guideId: payload.guideId,
        governmentId: payload.governmentId,
        languages: payload.languages || [],
        experience: payload.experience || 0
      };
    } else {
      body = {
        ...common,
        name: payload.name || `${payload.firstName || ''} ${payload.lastName || ''}`.trim() || undefined
      };
    }

    const endpoint = role === 'driver' ? '/auth/register/driver' : role === 'guide' ? '/auth/register/guide' : '/auth/register/traveller';
    const response = await api.post(endpoint, body);
    return response.data;
  },
  forgotPassword: async (email: string) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const response = await api.post('/auth/reset-password', { email, otp, newPassword });
    return response.data;
  },
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
  refresh: async (refreshToken: string) => {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  },
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};
