# CampusSync Backend - Quick Start Guide ⚡

## 🚀 Start Backend (5 Minutes)

```bash
# 1. Go to backend folder
cd backend

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. Start MongoDB (choose one):
sudo service mongod start                              # Linux service
brew services start mongodb-community                   # macOS Homebrew
docker run -d -p 27017:27017 --name mongodb mongo:latest   # Docker

# 5. Seed database with sample data
npm run seed

# 6. Start the server
npm run dev
```

**✅ Backend Ready at:** `http://localhost:5000`

---

## 🧪 Test It Works

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"prachi@mru.edu.in","password":"demo123"}'
```

**Save the token from response!**

### 3. Get Bookings (use your token)
```bash
curl http://localhost:5000/api/bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📱 Connect Frontend (10 Minutes)

### 1. Install Dependencies
```bash
# In root folder (not backend)
npm install axios @react-native-async-storage/async-storage
```

### 2. Create API Service

Create file: `services/api.js`

```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';  // Change for physical device

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

let authToken = null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
};

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (data) => api.post('/auth/signup', data),
};

export const bookingAPI = {
  getBookings: () => api.get('/bookings'),
  createBooking: (data) => api.post('/bookings', data),
  getUpcoming: () => api.get('/bookings/upcoming/all'),
};

export const roomAPI = {
  getRooms: (params) => api.get('/rooms', { params }),
  getRoomById: (id) => api.get(`/rooms/${id}`),
};

export const taskAPI = {
  getTasks: (params) => api.get('/tasks', { params }),
  createTask: (data) => api.post('/tasks', data),
  acceptTask: (id) => api.post(`/tasks/${id}/accept`),
};

export const activityAPI = {
  getActivities: (params) => api.get('/activities', { params }),
  registerForActivity: (id) => api.post(`/activities/${id}/register`),
};

export const notificationAPI = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
};

export default api;
```

### 3. Update LoginScreen

Replace the demo login logic:

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, setAuthToken } from '../services/api';

const handleLogin = async () => {
  try {
    const response = await authAPI.login(email, password);
    
    // Save token
    await AsyncStorage.setItem('authToken', response.token);
    await AsyncStorage.setItem('user', JSON.stringify(response.user));
    
    // Set token for API calls
    setAuthToken(response.token);
    
    // Navigate
    navigation.navigate('Dashboard', { userName: response.user.name });
  } catch (error) {
    Alert.alert('Error', error.message || 'Login failed');
  }
};
```

---

## 🔑 Test Accounts

After seeding database:

| Role | Email | Password |
|------|-------|----------|
| Student | prachi@mru.edu.in | demo123 |
| Teacher | rajesh@mru.edu.in | teacher123 |
| Student | amit@mru.edu.in | student123 |

---

## 📡 Network Configuration

### For Emulator/Simulator:
```javascript
const API_URL = 'http://localhost:5000/api';  // ✅ Works
```

### For Physical Device:

1. **Find your computer's IP:**
   ```bash
   # macOS/Linux
   ifconfig | grep "inet "
   
   # Windows
   ipconfig
   ```

2. **Update API_URL:**
   ```javascript
   const API_URL = 'http://192.168.1.100:5000/api';  // Use YOUR IP
   ```

3. **Same WiFi network required!**

---

## 📊 Available Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/signup` - Register
- `GET /api/auth/me` - Get current user

### Rooms
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/:id` - Get room details

### Bookings
- `GET /api/bookings` - Get user bookings
- `POST /api/bookings` - Create booking
- `DELETE /api/bookings/:id` - Cancel booking

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task
- `POST /api/tasks/:id/accept` - Accept task

### Activities
- `GET /api/activities` - Get all activities
- `POST /api/activities/:id/register` - Register

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read

**All private endpoints need:** `Authorization: Bearer <token>`

---

## 🛠️ Common Commands

```bash
# Start development server
npm run dev

# Seed database
npm run seed

# Start production
npm start

# Check if MongoDB is running
mongosh

# View logs
tail -f logs/server.log
```

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
```bash
# Start MongoDB
sudo service mongod start

# Check if running
sudo service mongod status
```

### Port 5000 Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in .env
PORT=5001
```

### Network Error from App
1. ✅ Backend running?
2. ✅ Correct IP address?
3. ✅ Same WiFi network?
4. ✅ Firewall blocking port 5000?

### 401 Unauthorized
1. ✅ Token saved after login?
2. ✅ Token set in API headers?
3. ✅ Token not expired?

---

## 📁 Project Structure

```
backend/
├── controllers/     # Business logic
├── models/          # Database schemas
├── routes/          # API endpoints
├── middleware/      # Auth & validation
├── seeders/         # Sample data
└── server.js        # Entry point
```

---

## 🎯 Next Steps

1. ✅ Start backend
2. ✅ Test with curl/Postman
3. ✅ Add API service to frontend
4. ✅ Update LoginScreen
5. ✅ Replace hardcoded data with API calls
6. ✅ Test end-to-end

---

## 📚 Full Documentation

- **Complete Backend Guide:** `backend/README.md`
- **Integration Guide:** `BACKEND_INTEGRATION_GUIDE.md`
- **Full Summary:** `BACKEND_COMPLETE_SUMMARY.md`

---

## ✨ You're Done!

Backend is running and ready to connect with your React Native app.

**Happy Coding! 🚀**
