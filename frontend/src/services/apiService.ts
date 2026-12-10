import apiClient from '../lib/apiClient';
import { getCachedRequest } from '../lib/requestCache';
import { withRetry } from '../lib/retry';

function buildCacheKey(url: string, config?: Record<string, unknown>) {
  if (!config || Object.keys(config).length === 0) {
    return url;
  }

  const normalized = Object.entries(config)
    .filter(([, value]) => value !== undefined)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => [key, value]);

  return `${url}:${JSON.stringify(normalized)}`;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message?: string;
  };
  user?: unknown;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  message?: string;
}

export async function get<T = unknown>(url: string, config?: Record<string, unknown>) {
  const cacheKey = typeof config?.cacheKey === 'string' ? `${url}:${config.cacheKey}` : buildCacheKey(url, config);
  const ttl = typeof config?.cacheTtlMs === 'number' ? config.cacheTtlMs : 30000;

  const shouldCache = config?.cache !== false;

  if (!shouldCache) {
    return withRetry(async () => {
      const response = await apiClient.get<T>(url, config);
      return response.data;
    });
  }

  return getCachedRequest(cacheKey, ttl, () =>
    withRetry(async () => {
      const response = await apiClient.get<T>(url, config);
      return response.data;
    })
  );
}

export async function post<T = unknown>(url: string, payload?: unknown, config?: Record<string, unknown>) {
  return withRetry(async () => {
    const response = await apiClient.post<T>(url, payload, config);
    return response.data;
  });
}

export async function put<T = unknown>(url: string, payload?: unknown, config?: Record<string, unknown>) {
  return withRetry(async () => {
    const response = await apiClient.put<T>(url, payload, config);
    return response.data;
  });
}

export async function del<T = unknown>(url: string, config?: Record<string, unknown>) {
  return withRetry(async () => {
    const response = await apiClient.delete<T>(url, config);
    return response.data;
  });
}

export default {
  get,
  post,
  put,
  del
};
