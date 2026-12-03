import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
export const AUTH_TOKEN_KEY = 'auracare_auth_token';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Attach JWT Authorization header on every request if token exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let errorMessage = 'An unexpected error occurred. Please try again.';
    if (error.response && error.response.data) {
      errorMessage = error.response.data.error || error.response.data.message || errorMessage;
      if (error.response.data.errors && Array.isArray(error.response.data.errors)) {
        errorMessage = error.response.data.errors.map((e) => e.message).join(' | ');
      }
    } else if (error.request) {
      errorMessage = 'Unable to connect to the server. Please check your internet or backend server.';
    }
    const enhancedError = new Error(errorMessage);
    enhancedError.status = error.response?.status;
    enhancedError.response = error.response;
    return Promise.reject(enhancedError);
  }
);

export const bookingApi = {
  // Authentication (Separate Portals + Shared Session)
  login: (credentials) => api.post('/auth/login', credentials),
  adminLogin: (credentials) => api.post('/auth/admin/login', credentials),
  customerLogin: (credentials) => api.post('/auth/customer/login', credentials),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),

  // Public Services, Providers & Availability
  getServices: (activeOnly = false) => api.get(`/services?active_only=${activeOnly}`),
  getServiceById: (id) => api.get(`/services/${id}`),
  getProviders: (activeOnly = false) => api.get(`/providers?active_only=${activeOnly}`),
  getProviderById: (id) => api.get(`/providers/${id}`),
  getProviderAvailability: (id) => api.get(`/providers/${id}/availability`),
  getAvailability: ({ service_id, provider_id, date, available_only = false }) =>
    api.get('/availability', {
      params: { service_id, provider_id, date, available_only },
    }),

  // Admin Portal APIs (Protected: ADMIN role)
  getAdminDashboard: () => api.get('/admin/dashboard'),
  getAdminCustomers: () => api.get('/admin/customers'),
  getAdminUsers: () => api.get('/admin/admins'),
  createAdminUser: (data) => api.post('/admin/admins', data),
  getAdminAppointments: (params = {}) => api.get('/admin/appointments', { params }),
  updateAdminAppointmentStatus: (id, status) =>
    api.patch(`/admin/appointments/${id}/status`, { status }),
  cancelAdminAppointment: (id, reason = '') =>
    api.patch(`/admin/appointments/${id}/cancel`, { reason }),
  getAdminServices: () => api.get('/admin/services'),
  createService: (data) => api.post('/admin/services', data),
  updateService: (id, data) => api.put(`/admin/services/${id}`, data),
  deleteService: (id) => api.delete(`/admin/services/${id}`),
  getAdminProviders: () => api.get('/admin/providers'),
  createProvider: (data) => api.post('/admin/providers', data),
  updateProvider: (id, data) => api.put(`/admin/providers/${id}`, data),
  deleteProvider: (id) => api.delete(`/admin/providers/${id}`),
  updateProviderAvailability: (id, schedules) =>
    api.put(`/admin/providers/${id}/availability`, { schedules }),

  // Customer Portal APIs (Protected: CUSTOMER role)
  getCustomerProfile: () => api.get('/customer/profile'),
  updateCustomerProfile: (data) => api.put('/customer/profile', data),
  getCustomerAppointments: (params = {}) => api.get('/customer/appointments', { params }),
  createCustomerAppointment: (data) => api.post('/customer/appointments', data),
  cancelCustomerAppointment: (id, reason = '') =>
    api.patch(`/customer/appointments/${id}/cancel`, { reason }),

  // General Bookings APIs (Guest / Booking Wizard)
  createBooking: (data) => api.post('/bookings', data),
  getBookings: (params = {}) => api.get('/bookings', { params }),
  getMyBookings: (params = {}) => api.get('/bookings/my', { params }),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  getBookingByReference: (ref) => api.get(`/bookings/reference/${ref}`),
  cancelBooking: (id, reason = '') => api.patch(`/bookings/${id}/cancel`, { reason }),
  updateBookingStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
  getDashboardStats: () => api.get('/dashboard/stats'),
};

export default bookingApi;
