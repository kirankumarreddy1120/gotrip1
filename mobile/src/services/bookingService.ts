import api from './api';

export const bookingService = {
  createBooking: async (payload: Record<string, unknown>) => api.post('/bookings', payload),
  getBookings: async (params?: { limit?: number; page?: number }) => api.get('/bookings', { params }),
  getBooking: async (bookingId: string) => api.get(`/bookings/${bookingId}`),
  updateBooking: async (bookingId: string, payload: Record<string, unknown>) => api.put(`/bookings/${bookingId}`, payload),
  cancelBooking: async (bookingId: string) => api.delete(`/bookings/${bookingId}`),
  createPayment: async (payload: Record<string, unknown>) => api.post('/payments', payload),
  createPaymentOrder: async (payload: Record<string, unknown>) => api.post('/payments/create-order', payload),
  paymentSuccess: async (payload: Record<string, unknown>) => api.post('/payments/success', payload),
  paymentFailure: async (payload: Record<string, unknown>) => api.post('/payments/failure', payload),
  getInvoice: async (paymentId: string) => api.get(`/payments/${paymentId}/invoice`, { responseType: 'blob' })
};
