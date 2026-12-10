import { apiClient } from './axiosClient';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'traveller' | 'driver' | 'guide' | 'admin';
  phone?: string;
  avatar?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: AuthUser['role'];
}

const mockDelay = () => new Promise((resolve) => window.setTimeout(resolve, 180));

const mockAuthResponse = (userOverrides: Partial<AuthUser> = {}): AuthResponse => ({
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  user: {
    id: 'user-001',
    fullName: 'GoTrip User',
    email: 'hello@gotrip.in',
    role: 'traveller',
    ...userOverrides
  }
});

export const authService = {
  async login(payload: LoginPayload) {
    await mockDelay();
    return { data: mockAuthResponse({ email: payload.email }) };
  },

  async register(payload: RegisterPayload) {
    await mockDelay();
    return { data: mockAuthResponse({ fullName: payload.fullName, email: payload.email, role: payload.role }) };
  },

  async logout() {
    await mockDelay();
    return { data: { success: true } };
  },

  async me() {
    await mockDelay();
    return { data: { user: mockAuthResponse().user } };
  },

  async refreshToken(refreshToken: string) {
    await mockDelay();
    return {
      data: {
        accessToken: 'refreshed-access-token',
        refreshToken: refreshToken || 'mock-refresh-token'
      }
    };
  },

  async requestPasswordReset(email: string) {
    await mockDelay();
    return { data: { success: true, message: `Reset instructions sent to ${email}` } };
  }
};

export default authService;
