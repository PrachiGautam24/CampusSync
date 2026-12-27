import axios from 'axios';

// API Configuration
// Use relative /api path in production (Vercel deployment)
// In development, point to localhost backend
const isProduction = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
const API_URL = isProduction
  ? '/api'  // Production: same domain as frontend
  : 'http://localhost:5000/api';  // Development: local backend

console.log('🌐 Environment:', isProduction ? 'Production' : 'Development');
console.log('🔗 API URL:', API_URL);

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 30000, // Increased to 30 seconds for room searches with availability checks
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management
let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response.data;
  },
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error('Response error:', error.response.status, error.response.data);
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network error:', error.message);
      return Promise.reject({ 
        success: false,
        message: 'Network error. Please check your connection and ensure the backend server is running.' 
      });
    } else {
      console.error('Error:', error.message);
      return Promise.reject({ success: false, message: error.message });
    }
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (data) => api.post('/auth/signup', data),
  verifyEmail: (email, code) => api.post('/auth/verify-email', { email, code }),
  resendVerification: (email) => api.post('/auth/resend-verification', { email }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  getMe: () => api.get('/auth/me'),
  updatePassword: (currentPassword, newPassword) => 
    api.put('/auth/update-password', { currentPassword, newPassword }),
  logout: () => api.post('/auth/logout'),
};

// Room API
export const roomAPI = {
  getRooms: (params) => api.get('/rooms', { params }),
  getRoomById: (id) => api.get(`/rooms/${id}`),
  checkAvailability: (id, params) => api.get(`/rooms/${id}/availability`, { params }),
  createRoom: (data) => api.post('/rooms', data),
  updateRoom: (id, data) => api.put(`/rooms/${id}`, data),
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
};

// Booking API
export const bookingAPI = {
  getBookings: (params) => api.get('/bookings', { params }),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  createBooking: (data) => api.post('/bookings', data),
  updateBooking: (id, data) => api.put(`/bookings/${id}`, data),
  cancelBooking: (id, reason) => api.delete(`/bookings/${id}`, { data: { reason } }),
  getUpcoming: () => api.get('/bookings/upcoming/all'),
  getPast: () => api.get('/bookings/past/all'),
};

// Activity API
export const activityAPI = {
  getActivities: (params) => api.get('/activities', { params }),
  getActivityById: (id) => api.get(`/activities/${id}`),
  createActivity: (data) => api.post('/activities', data),
  updateActivity: (id, data) => api.put(`/activities/${id}`, data),
  deleteActivity: (id) => api.delete(`/activities/${id}`),
  registerForActivity: (id) => api.post(`/activities/${id}/register`),
  unregisterFromActivity: (id) => api.delete(`/activities/${id}/unregister`),
};

// Task API
export const taskAPI = {
  getTasks: (params) => api.get('/tasks', { params }),
  getMyTasks: () => api.get('/tasks/my-tasks'),
  getTaskById: (id) => api.get(`/tasks/${id}`),
  createTask: (data) => api.post('/tasks', data),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
  acceptTask: (id) => api.post(`/tasks/${id}/accept`),
  completeTask: (id, data) => api.post(`/tasks/${id}/complete`, data),
  addComment: (id, comment) => api.post(`/tasks/${id}/comments`, { comment }),
  rateTask: (id, rating, feedback) => api.post(`/tasks/${id}/rate`, { rating, feedback }),
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getNotificationById: (id) => api.get(`/notifications/${id}`),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  deleteAllNotifications: () => api.delete('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread/count'),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadProfilePicture: (formData) => 
    api.post('/users/profile/picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getUserById: (id) => api.get(`/users/${id}`),
  getAllUsers: (params) => api.get('/users', { params }),
  updateUserRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// Lost & Found API
export const lostFoundAPI = {
  getItems: (params) => api.get('/lost-found', { params }),
  getItemById: (id) => api.get(`/lost-found/${id}`),
  reportItem: (data) => api.post('/lost-found', data),
  updateItem: (id, data) => api.put(`/lost-found/${id}`, data),
  deleteItem: (id) => api.delete(`/lost-found/${id}`),
  claimItem: (id) => api.post(`/lost-found/${id}/claim`),
  resolveItem: (id) => api.post(`/lost-found/${id}/resolve`),
};

// Timetable API
export const timetableAPI = {
  syncTimetable: () => api.post('/timetable/sync'),
  getTodayTimetable: () => api.get('/timetable/today'),
  getMyClasses: () => api.get('/timetable/my-classes'),
  getRoomTimetable: (roomNumber) => api.get(`/timetable/room/${roomNumber}`),
  getAvailableRoomsNow: () => api.get('/timetable/available-now'),
  getSyncStatus: () => api.get('/timetable/sync-status'),
  getPeriods: () => api.get('/timetable/periods'),
};

export default api;
