import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const ENV = process.env.EXPO_PUBLIC_ENV ?? extra.env ?? 'development';
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? 'http://localhost:5000/api';
export const ENABLE_LOGS = process.env.EXPO_PUBLIC_ENABLE_LOGS === 'true' || extra.enableLogs === true;

export const isDevelopment = ENV !== 'production';
