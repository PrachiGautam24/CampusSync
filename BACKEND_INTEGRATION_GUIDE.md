# Backend Integration Guide for CampusSync

This guide explains how to connect the React Native frontend to the Node.js backend API.

## 🚀 Quick Start

### 1. Start the Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start MongoDB
sudo service mongod start
# OR using Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest

# Seed the database
npm run seed

# Start the server
npm run dev
```

Backend will run at: `http://localhost:5000`

### 2. Install Frontend Dependencies

```bash
# In the root directory
npm install axios
# OR
npx expo install axios
```

### 3. Create API Service

Create a new file: `services/api.js`

```javascript
import axios from 'axios';

// API Configuration
const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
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
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // Server responded with error
      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request made but no response
      return Promise.reject({ message: 'Network error. Please check your connection.' });
    } else {
      return Promise.reject({ message: error.message });
    }
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (data) => api.post('/auth/signup', data),
  verifyEmail: (email, code) => api.post('/auth/verify-email', { email, code }),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Room API
export const roomAPI = {
  getRooms: (params) => api.get('/rooms', { params }),
  getRoomById: (id) => api.get(`/rooms/${id}`),
  checkAvailability: (id, params) => api.get(`/rooms/${id}/availability`, { params }),
};

// Booking API
export const bookingAPI = {
  getBookings: (params) => api.get('/bookings', { params }),
  createBooking: (data) => api.post('/bookings', data),
  cancelBooking: (id) => api.delete(`/bookings/${id}`),
  getUpcoming: () => api.get('/bookings/upcoming/all'),
  getPast: () => api.get('/bookings/past/all'),
};

// Activity API
export const activityAPI = {
  getActivities: (params) => api.get('/activities', { params }),
  getActivityById: (id) => api.get(`/activities/${id}`),
  registerForActivity: (id) => api.post(`/activities/${id}/register`),
};

// Task API
export const taskAPI = {
  getTasks: (params) => api.get('/tasks', { params }),
  getMyTasks: () => api.get('/tasks/my-tasks'),
  getTaskById: (id) => api.get(`/tasks/${id}`),
  createTask: (data) => api.post('/tasks', data),
  acceptTask: (id) => api.post(`/tasks/${id}/accept`),
  completeTask: (id) => api.post(`/tasks/${id}/complete`),
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread/count'),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

export default api;
```

## 🔄 Update LoginScreen to Use Backend

Replace `screens/LoginScreen.js`:

```javascript
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { authAPI, setAuthToken } from '../services/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('prachi@mru.edu.in');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login(email, password);
      
      if (response.success) {
        // Save token
        await AsyncStorage.setItem('authToken', response.token);
        await AsyncStorage.setItem('user', JSON.stringify(response.user));
        
        // Set token in API
        setAuthToken(response.token);
        
        // Navigate to dashboard
        navigation.navigate('Dashboard', { userName: response.user.name });
      }
    } catch (error) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* ... existing UI code ... */}
      
      <TouchableOpacity 
        style={styles.loginButton} 
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.loginButtonText}>Login</Text>
        )}
      </TouchableOpacity>
      
      {/* ... rest of the UI ... */}
    </View>
  );
}
```

## 🏢 Update RoomFinderScreen to Use Backend

```javascript
import { useEffect, useState } from 'react';
import { roomAPI, bookingAPI } from '../services/api';

export default function RoomFinderScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await bookingAPI.getBookings();
      if (response.success) {
        setBookings(response.bookings);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await roomAPI.getRooms({
        block: block === 'All Blocks' ? undefined : block.split(' ')[1],
        date,
        time
      });
      
      if (response.success) {
        navigation.navigate('AvailableRooms', {
          date,
          time,
          block,
          rooms: response.rooms
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to search rooms');
    } finally {
      setLoading(false);
    }
  };

  // ... rest of the component
}
```

## 📋 Update CreateTaskScreen to Use Backend

```javascript
import { taskAPI } from '../services/api';

const handlePostTask = async () => {
  if (!title.trim() || !description.trim()) {
    Alert.alert('Error', 'Please fill all required fields');
    return;
  }

  setLoading(true);
  try {
    const response = await taskAPI.createTask({
      title,
      description,
      category,
      priority,
      isTeacherTask
    });

    if (response.success) {
      Alert.alert(
        'Success',
        'Task posted successfully',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  } catch (error) {
    Alert.alert('Error', error.message || 'Failed to create task');
  } finally {
    setLoading(false);
  }
};
```

## 🔔 Update NotificationsScreen to Use Backend

```javascript
import { useEffect, useState } from 'react';
import { notificationAPI } from '../services/api';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationAPI.getNotifications();
      if (response.success) {
        setNotifications(response.notifications);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      // Update local state
      setNotifications(notifications.map(n => 
        n._id === id ? { ...n, isRead: true } : n
      ));
    } catch (error) {
      console.error('Failed to mark as read');
    }
  };

  // ... rest of the component
}
```

## 🔐 Add Authentication Context

Create `contexts/AuthContext.js`:

```javascript
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, setAuthToken } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('user');
      
      if (token && userData) {
        setAuthToken(token);
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Failed to load auth', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await authAPI.login(email, password);
    if (response.success) {
      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('user', JSON.stringify(response.user));
      setAuthToken(response.token);
      setUser(response.user);
    }
    return response;
  };

  const logout = async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('user');
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

Update `App.js`:

```javascript
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  // ... font loading code ...

  return (
    <AuthProvider>
      <BookingProvider>
        <AppNavigator />
      </BookingProvider>
    </AuthProvider>
  );
}
```

## 📱 Install Required Dependencies

```bash
npm install axios @react-native-async-storage/async-storage
# OR
npx expo install axios @react-native-async-storage/async-storage
```

## 🌐 Network Configuration for Expo

### For iOS Simulator / Android Emulator:
Use `http://localhost:5000` in `services/api.js`

### For Physical Device:
1. Find your computer's IP address:
   ```bash
   # On macOS/Linux
   ifconfig | grep "inet "
   
   # On Windows
   ipconfig
   ```

2. Update API_URL in `services/api.js`:
   ```javascript
   const API_URL = 'http://192.168.1.100:5000/api'; // Use your IP
   ```

3. Ensure your device and computer are on the same network

### For Production:
Deploy backend to a service like:
- Heroku: `https://your-app.herokuapp.com/api`
- Railway: `https://your-app.railway.app/api`
- Render: `https://your-app.onrender.com/api`

## ✅ Testing Checklist

- [ ] Backend server running on port 5000
- [ ] MongoDB running and seeded
- [ ] Frontend can reach backend (check network)
- [ ] Login works and stores token
- [ ] API calls include authorization header
- [ ] Error handling works
- [ ] Loading states display correctly

## 🐛 Common Issues

### 1. Network Error
- **Issue**: Can't connect to backend
- **Solution**: Check API_URL, ensure backend is running, verify network connectivity

### 2. CORS Error (Web only)
- **Issue**: CORS policy blocking requests
- **Solution**: Backend already configured with CORS, ensure FRONTEND_URL in .env matches

### 3. 401 Unauthorized
- **Issue**: Token not being sent
- **Solution**: Verify setAuthToken is called after login, check AsyncStorage

### 4. MongoDB Connection Failed
- **Issue**: Backend can't connect to MongoDB
- **Solution**: Ensure MongoDB is running, check MONGODB_URI in .env

## 📊 API Response Format

All API responses follow this format:

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ]
}
```

## 🎯 Next Steps

1. Replace all hardcoded data with API calls
2. Implement loading states throughout the app
3. Add error handling for network failures
4. Implement pull-to-refresh functionality
5. Add offline support with AsyncStorage caching
6. Implement real-time updates with Socket.io

## 📚 Additional Resources

- [Axios Documentation](https://axios-http.com/docs/intro)
- [AsyncStorage Guide](https://react-native-async-storage.github.io/async-storage/)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)

---

Need help? Check the main README or create an issue on GitHub!
