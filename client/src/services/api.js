
import axios from "axios";
import { config } from "../config/env";
import { apiToast } from "../utils/toast";

// Log the API base URL in development
if (config.IS_DEVELOPMENT) {
  console.log('🌐 API Service initialized with base URL:', config.API_BASE_URL);
}

// Create axios instance with environment-based configuration
const API = axios.create({ 
  baseURL: config.API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'X-App-Version': config.APP_VERSION,
  }
});

// Request interceptor for debugging in development
API.interceptors.request.use(
  (req) => {
    const user = JSON.parse(localStorage.getItem("user") || '{}');
    const token = localStorage.getItem("token") || user?.token;
    if (token) req.headers.Authorization = `Bearer ${token}`;
    
    // Log requests in development
    if (config.IS_DEVELOPMENT) {
      console.log(`🚀 API Request: ${req.method?.toUpperCase()} ${req.url}`, req);
    }
    
    return req;
  },
  (error) => {
    if (config.IS_DEVELOPMENT) {
      console.error('❌ API Request Error:', error);
    }
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
API.interceptors.response.use(
  (response) => {
    // Log successful responses in development
    if (config.IS_DEVELOPMENT) {
      console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response);
    }
    return response;
  },
  (error) => {
    // Log errors in development
    if (config.IS_DEVELOPMENT) {
      console.error('❌ API Response Error:', error);
    }

    // Handle different error types
    if (error.code === 'ECONNABORTED') {
      // Timeout error
      apiToast.error(error, 'Request timeout. Please try again.');
    } else if (!error.response) {
      // Network error
      apiToast.networkError();
    } else {
      // HTTP errors
      switch (error.response.status) {
        case 401:
          // Unauthorized - redirect to login
          apiToast.unauthorized();
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          setTimeout(() => {
            window.location.href = "/login";
          }, 2000);
          break;
          
        case 403:
          // Forbidden
          apiToast.error(error, 'Access denied. You do not have permission to perform this action.');
          break;
          
        case 404:
          // Not found
          apiToast.error(error, 'The requested resource was not found.');
          break;
          
        case 429:
          // Rate limit
          apiToast.error(error, 'Too many requests. Please wait a moment and try again.');
          break;
          
        case 500:
        case 502:
        case 503:
        case 504:
          // Server errors
          apiToast.serverError();
          break;
          
        default:
          // Other errors
          apiToast.error(error);
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth APIs
export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);
export const forgotPassword = (data) => API.post("/auth/forgot-password", data);
export const resetPassword = (data) => API.post("/auth/reset-password", data);

// Car APIs
export const getCars = () => API.get("/cars");
export const getCarById = (id) => API.get(`/cars/${id}`);
export const addCar = (data) => API.post("/cars", data);
export const updateCar = (id, data) => API.put(`/cars/${id}`, data);
export const deleteCar = (id) => API.delete(`/cars/${id}`);

// Booking APIs - User & Admin endpoints
export const createBooking = (data) => API.post("/bookings", data);
export const getUserBookings = () => API.get("/bookings/user"); // User-specific bookings
export const getAllBookings = () => API.get("/bookings"); // Admin: Get all bookings (requires admin auth)
export const cancelBooking = (id) => API.delete(`/bookings/${id}`);
export const approveBooking = (id) => API.put(`/bookings/${id}/approve`); // Admin only
export const declineBooking = (id) => API.put(`/bookings/${id}/decline`); // Admin only
export const deleteBooking = (id) => API.delete(`/bookings/admin/${id}`); // Admin only
export const generateReceipt = (id) => API.get(`/bookings/${id}/receipt`, { responseType: 'blob' });
export const getReceiptData = (id) => API.get(`/bookings/${id}/receipt-data`);
export const emailReceipt = (id) => API.post(`/bookings/${id}/email-receipt`);

// User APIs
export const getUserProfile = () => API.get("/users/profile");
export const updateUserProfile = (data) => API.put("/users/profile", data);
export const changePassword = (data) => API.put("/users/change-password", data);

// Admin APIs - Users Management
export const getAllUsers = () => API.get("/admin/users"); // Admin endpoint for getting all users
export const getAdminUsers = () => API.get("/admin/users"); // Alias for consistency
export const updateUser = (id, data) => API.put(`/admin/users/${id}`, data); // Admin user update
export const deleteUser = (id) => API.delete(`/admin/users/${id}`); // Admin user delete
export const deleteAdminUser = (id) => API.delete(`/admin/users/${id}`); // Alias for consistency

// Admin APIs - Dashboard & Stats
export const getAdminStats = () => API.get("/admin/dashboard-stats");
export const updateCarAvailability = (id, data) => API.patch(`/admin/cars/${id}/availability`, data);

// Contact APIs
export const submitContactForm = (data) => API.post("/contact", data);
export const subscribeNewsletter = (data) => API.post("/subscribe", data);

export default API;
