import { useEffect, useState } from 'react';
import { getErrorMessage } from '../lib/apiClient';
import apiService from '../services/apiService';

const DEFAULT_CACHE_TTL_MS = 30000;

interface UseTravellerApiOptions<T> {
  request: () => Promise<T>;
  dependencies?: unknown[];
}

export function useTravellerApi<T>({ request, dependencies = [] }: UseTravellerApiOptions<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const result = await request();
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, dependencies);

  return { data, loading, error };
}

function withCache<T>(url: string, params?: Record<string, unknown>, ttlMs = DEFAULT_CACHE_TTL_MS) {
  return apiService.get<T>(url, { ...(params ?? {}), cache: true, cacheKey: url, cacheTtlMs: ttlMs });
}

export const travellerApi = {
  getProfile: () => withCache('/traveller/profile', undefined, 60000),
  updateProfile: (payload: Record<string, unknown>) => apiService.put('/traveller/profile', payload),
  getDestinations: (params?: Record<string, unknown>) => withCache('/traveller/destinations', params, 60000),
  getTouristPlaces: (params?: Record<string, unknown>) => withCache('/traveller/tourist-places', params, 60000),
  getWishlist: () => withCache('/traveller/wishlist', undefined, 30000),
  addWishlist: (destinationId: string) => apiService.post('/traveller/wishlist', { destinationId }),
  removeWishlist: (id: string) => apiService.del(`/traveller/wishlist/${id}`),
  getDashboard: () => withCache('/traveller/dashboard', undefined, 30000),
  getNotifications: () => withCache('/traveller/notifications', undefined, 15000),
  getBookings: (params?: Record<string, unknown>) => withCache('/bookings', params, 15000),
  createBooking: (payload: Record<string, unknown>) => apiService.post('/bookings', payload),
  cancelBooking: (id: string) => apiService.del(`/bookings/${id}`),
  createTripPlan: (payload: Record<string, unknown>) => apiService.post('/trip-planner', payload),
  getTripPlan: (id: string) => apiService.get(`/trip-planner/${id}`),
  getAdminDashboard: () => withCache('/admin/dashboard', undefined, 30000),
  getAdminTravellers: (params?: Record<string, unknown>) => withCache('/admin/travellers', params, 15000),
  getAdminDrivers: (params?: Record<string, unknown>) => withCache('/admin/drivers', params, 15000),
  getAdminGuides: (params?: Record<string, unknown>) => withCache('/admin/guides', params, 15000),
  getAdminBookings: (params?: Record<string, unknown>) => withCache('/admin/bookings', params, 15000),
  getAdminPayments: (params?: Record<string, unknown>) => withCache('/admin/payments', params, 15000),
  getAdminAnalytics: () => withCache('/admin/analytics', undefined, 45000),
  createPaymentOrder: (payload: Record<string, unknown>) => apiService.post('/payments/create-order', payload),
  confirmPayment: (payload: Record<string, unknown>) => apiService.post('/payments/success', payload),
  failPayment: (payload: Record<string, unknown>) => apiService.post('/payments/failure', payload),
  getPayments: (params?: Record<string, unknown>) => withCache('/payments', params, 15000),
  downloadInvoice: (paymentId: string) => apiService.get<Blob>(`/payments/${paymentId}/invoice`, { responseType: 'blob', cache: false }),
  requestRefund: (paymentId: string, bookingId: string) => apiService.post(`/payments/${paymentId}/refund`, { bookingId })
};
