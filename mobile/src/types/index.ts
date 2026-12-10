export type UserRole = 'traveller' | 'driver' | 'guide' | 'admin';

export interface User {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  role?: UserRole;
  phone?: string;
  avatar?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
  phone?: string;
  role?: UserRole;
  driverId?: string;
  licenseNumber?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  guideId?: string;
  governmentId?: string;
  languages?: string[];
  experience?: number;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total?: number;
}

export type AppParamList = {
  Auth: undefined;
  App: undefined;
  Home: undefined;
  Profile: undefined;
  Trips: undefined;
  Bookings: undefined;
  Notifications: undefined;
};
