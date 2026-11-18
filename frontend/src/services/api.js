import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let errorMessage = 'An unexpected error occurred. Please try again.';
    if (error.response && error.response.data) {
      errorMessage = error.response.data.error || error.response.data.message || errorMessage;
      if (error.response.data.errors && Array.isArray(error.response.data.errors)) {
        errorMessage = error.response.data.errors.map(e => e.message).join(' | ');
      }
    } else if (error.request) {
      errorMessage = 'Unable to connect to the server. Please check your internet or backend server.';
    }
    const enhancedError = new Error(errorMessage);
    enhancedError.response = error.response;
    return Promise.reject(enhancedError);
  }
);

export const bookingApi = {
  // Services
  getServices: (activeOnly = false) => api.get(`/services?active_only=${activeOnly}`),
  getServiceById: (id) => api.get(`/services/${id}`),
  createService: (data, adminKey = 'admin_secret_key_2026') =>
    api.post('/services', data, { headers: { 'x-admin-key': adminKey } }),
  updateService: (id, data, adminKey = 'admin_secret_key_2026') =>
    api.put(`/services/${id}`, data, { headers: { 'x-admin-key': adminKey } }),
  deleteService: (id, adminKey = 'admin_secret_key_2026') =>
    api.delete(`/services/${id}`, { headers: { 'x-admin-key': adminKey } }),

  // Providers
  getProviders: (activeOnly = false) => api.get(`/providers?active_only=${activeOnly}`),
  getProviderById: (id) => api.get(`/providers/${id}`),
  createProvider: (data, adminKey = 'admin_secret_key_2026') =>
    api.post('/providers', data, { headers: { 'x-admin-key': adminKey } }),
  updateProvider: (id, data, adminKey = 'admin_secret_key_2026') =>
    api.put(`/providers/${id}`, data, { headers: { 'x-admin-key': adminKey } }),
  deleteProvider: (id, adminKey = 'admin_secret_key_2026') =>
    api.delete(`/providers/${id}`, { headers: { 'x-admin-key': adminKey } }),
  getProviderAvailability: (id) => api.get(`/providers/${id}/availability`),
  updateProviderAvailability: (id, schedules, adminKey = 'admin_secret_key_2026') =>
    api.put(`/providers/${id}/availability`, { schedules }, { headers: { 'x-admin-key': adminKey } }),

  // Availability / Slots
  getAvailability: ({ service_id, provider_id, date, available_only = false }) =>
    api.get(`/availability`, {
      params: { service_id, provider_id, date, available_only },
    }),

  // Bookings
  createBooking: (data) => api.post('/bookings', data),
  getBookings: (params = {}) => api.get('/bookings', { params }),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  getBookingByReference: (ref) => api.get(`/bookings/reference/${ref}`),
  cancelBooking: (id, reason = '') => api.patch(`/bookings/${id}/cancel`, { reason }),
  updateBookingStatus: (id, status, adminKey = 'admin_secret_key_2026') =>
    api.patch(`/bookings/${id}/status`, { status }, { headers: { 'x-admin-key': adminKey } }),

  // Dashboard Stats
  getDashboardStats: () => api.get('/dashboard/stats'),
};

export default bookingApi;
