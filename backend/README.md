# CampusSync Backend API

Complete REST API backend for the CampusSync mobile application built with Node.js, Express, and MongoDB.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Email verification with OTP
  - Password reset functionality
  - Role-based access control (Student, Teacher, Admin)

- **Room Booking System**
  - Search and filter available rooms
  - Create, update, and cancel bookings
  - Check room availability
  - View upcoming and past bookings

- **Activity Management**
  - Browse events, workshops, hackathons
  - Register for activities
  - Category-based filtering

- **Help Hub (Task Management)**
  - Create and browse help tasks
  - Accept tasks to help peers
  - Track active and completed tasks
  - Comment system
  - Rating and feedback

- **Notifications**
  - Real-time notification system
  - Multiple notification types
  - Mark as read functionality

- **Lost & Found**
  - Report lost/found items
  - Claim items
  - Match notifications

- **User Management**
  - Profile management
  - User search and filtering
  - Admin controls

## 📋 Prerequisites

- Node.js >= 18.0.0
- MongoDB >= 4.4
- npm or yarn

## 🛠️ Installation

1. **Clone the repository and navigate to backend**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/campussync
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:8081
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo service mongod start
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Seed the database (optional but recommended)**
   ```bash
   npm run seed
   ```

6. **Start the server**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

The API will be running at `http://localhost:5000`

## 🧪 Test the API

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "prachi@mru.edu.in",
    "password": "demo123"
  }'
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/signup` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| POST | `/auth/verify-email` | Verify email with OTP | No |
| POST | `/auth/resend-verification` | Resend verification code | No |
| POST | `/auth/forgot-password` | Request password reset | No |
| POST | `/auth/reset-password` | Reset password with token | No |
| GET | `/auth/me` | Get current user | Yes |
| PUT | `/auth/update-password` | Update password | Yes |
| POST | `/auth/logout` | Logout user | Yes |

### Room Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/rooms` | Get all rooms (with filters) | No |
| GET | `/rooms/:id` | Get single room | No |
| POST | `/rooms` | Create room | Yes (Admin/Teacher) |
| PUT | `/rooms/:id` | Update room | Yes (Admin/Teacher) |
| DELETE | `/rooms/:id` | Delete room | Yes (Admin) |
| GET | `/rooms/:id/availability` | Check availability | No |

### Booking Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/bookings` | Get user bookings | Yes |
| GET | `/bookings/:id` | Get single booking | Yes |
| POST | `/bookings` | Create booking | Yes |
| PUT | `/bookings/:id` | Update booking | Yes |
| DELETE | `/bookings/:id` | Cancel booking | Yes |
| GET | `/bookings/upcoming/all` | Get upcoming bookings | Yes |
| GET | `/bookings/past/all` | Get past bookings | Yes |

### Activity Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/activities` | Get all activities | No |
| GET | `/activities/:id` | Get single activity | No |
| POST | `/activities` | Create activity | Yes (Teacher/Admin) |
| PUT | `/activities/:id` | Update activity | Yes (Teacher/Admin) |
| DELETE | `/activities/:id` | Delete activity | Yes (Admin) |
| POST | `/activities/:id/register` | Register for activity | Yes |
| DELETE | `/activities/:id/unregister` | Unregister | Yes |

### Task Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/tasks` | Get all tasks | Yes |
| GET | `/tasks/my-tasks` | Get user's tasks | Yes |
| GET | `/tasks/:id` | Get single task | Yes |
| POST | `/tasks` | Create task | Yes |
| PUT | `/tasks/:id` | Update task | Yes |
| DELETE | `/tasks/:id` | Delete task | Yes |
| POST | `/tasks/:id/accept` | Accept task | Yes |
| POST | `/tasks/:id/complete` | Complete task | Yes |
| POST | `/tasks/:id/comments` | Add comment | Yes |
| POST | `/tasks/:id/rate` | Rate task | Yes |

### Notification Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/notifications` | Get user notifications | Yes |
| GET | `/notifications/:id` | Get single notification | Yes |
| PUT | `/notifications/:id/read` | Mark as read | Yes |
| PUT | `/notifications/read-all` | Mark all as read | Yes |
| DELETE | `/notifications/:id` | Delete notification | Yes |
| DELETE | `/notifications` | Delete all | Yes |
| GET | `/notifications/unread/count` | Get unread count | Yes |

### User Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/users/profile` | Get current profile | Yes |
| PUT | `/users/profile` | Update profile | Yes |
| POST | `/users/profile/picture` | Upload profile pic | Yes |
| GET | `/users/:id` | Get user by ID | Yes |
| GET | `/users` | Get all users | Yes (Admin) |
| PUT | `/users/:id/role` | Update user role | Yes (Admin) |
| DELETE | `/users/:id` | Delete user | Yes (Admin) |

### Lost & Found Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/lost-found` | Get all items | Yes |
| GET | `/lost-found/:id` | Get single item | Yes |
| POST | `/lost-found` | Report item | Yes |
| PUT | `/lost-found/:id` | Update item | Yes |
| DELETE | `/lost-found/:id` | Delete item | Yes |
| POST | `/lost-found/:id/claim` | Claim item | Yes |
| POST | `/lost-found/:id/resolve` | Resolve item | Yes |

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Example with curl:
```bash
curl http://localhost:5000/api/bookings \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## 📝 Request/Response Examples

### Create Booking
```bash
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "room": "60d5ec49f1b2c8b1f8e4c8a1",
  "date": "Mon, 20 Oct",
  "timeSlot": "10:00 AM – 12:00 PM",
  "startTime": "10:00 AM",
  "endTime": "12:00 PM",
  "purpose": "Study / Group Work",
  "attendees": 5
}
```

Response:
```json
{
  "success": true,
  "message": "Booking created successfully",
  "booking": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a2",
    "user": "60d5ec49f1b2c8b1f8e4c8a0",
    "room": {
      "_id": "60d5ec49f1b2c8b1f8e4c8a1",
      "roomNumber": "A-101",
      "block": "A",
      "type": "Classroom"
    },
    "date": "Mon, 20 Oct",
    "timeSlot": "10:00 AM – 12:00 PM",
    "purpose": "Study / Group Work",
    "status": "Confirmed",
    "createdAt": "2024-10-18T10:00:00.000Z"
  }
}
```

### Create Task
```bash
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Need help with React Native",
  "description": "Having issues with navigation in my app",
  "category": "Technical",
  "priority": "High",
  "isTeacherTask": false
}
```

## 🗂️ Project Structure

```
backend/
├── controllers/        # Request handlers
│   ├── authController.js
│   ├── userController.js
│   ├── roomController.js
│   ├── bookingController.js
│   ├── activityController.js
│   ├── taskController.js
│   ├── notificationController.js
│   └── lostFoundController.js
├── models/            # Database models
│   ├── User.js
│   ├── Room.js
│   ├── Booking.js
│   ├── Activity.js
│   ├── Task.js
│   ├── Notification.js
│   └── LostItem.js
├── routes/            # API routes
│   ├── auth.js
│   ├── users.js
│   ├── rooms.js
│   ├── bookings.js
│   ├── activities.js
│   ├── tasks.js
│   ├── notifications.js
│   └── lostFound.js
├── middleware/        # Custom middleware
│   ├── auth.js
│   └── validation.js
├── seeders/          # Database seeders
│   └── seedDatabase.js
├── server.js         # App entry point
├── package.json
├── .env.example
└── README.md
```

## 👤 Test Accounts

After seeding the database, you can use these accounts:

**Student Account:**
- Email: `prachi@mru.edu.in`
- Password: `demo123`

**Teacher Account:**
- Email: `rajesh@mru.edu.in`
- Password: `teacher123`

**Another Student:**
- Email: `amit@mru.edu.in`
- Password: `student123`

## 🔧 Development

### Run in development mode (with auto-reload)
```bash
npm run dev
```

### Seed database with sample data
```bash
npm run seed
```

### Clear and reseed database
Just run the seed command again - it automatically clears existing data.

## 🌐 Deployment

### Environment Variables for Production

Make sure to set these in your production environment:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/campussync
JWT_SECRET=your_super_secure_secret_key_minimum_32_characters
JWT_EXPIRE=7d
FRONTEND_URL=https://your-app-url.com
```

### Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create app
heroku create campussync-api

# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set JWT_SECRET=your_secret_key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Seed database
heroku run npm run seed
```

### Deploy to Railway/Render

1. Connect your GitHub repository
2. Set environment variables in dashboard
3. Deploy automatically on push

## 🧪 Testing with Postman

Import the API collection:

1. Open Postman
2. Import > Link
3. Use base URL: `http://localhost:5000/api`
4. Test authentication first to get JWT token
5. Use token in subsequent requests

## 📊 Database Schema

### User
- name, email, password
- role (student/teacher/admin)
- department, year, phone
- profilePicture, isEmailVerified
- Timestamps

### Room
- roomNumber, block, type
- capacity, floor
- amenities, features, equipment
- upcomingClasses
- Timestamps

### Booking
- user (ref), room (ref)
- date, timeSlot, startTime, endTime
- purpose, status
- isUpcoming
- Timestamps

### Task
- title, description
- category, priority
- createdBy (ref), acceptedBy (ref)
- status, department
- isTeacherTask
- comments, rating, feedback
- Timestamps

### Activity
- title, description, category
- date, time, location, organizer
- capacity, registeredUsers
- status, tags
- Timestamps

### Notification
- user (ref), type, title, message
- icon, iconColor, iconBgColor
- isRead, priority
- relatedId, relatedModel
- Timestamps

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🐛 Known Issues

- Email sending not implemented (OTP codes logged to console)
- File upload for profile pictures needs implementation
- Push notifications not implemented

## 🔮 Future Enhancements

- [ ] Implement email service (SendGrid/Mailgun)
- [ ] Add file upload with Multer/S3
- [ ] Implement real-time features with Socket.io
- [ ] Add push notifications
- [ ] Implement caching with Redis
- [ ] Add rate limiting
- [ ] Add API documentation with Swagger
- [ ] Add unit and integration tests
- [ ] Implement payment gateway for stipends

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Email: support@campussync.com

---

**Built with ❤️ for Manav Rachna University**
