# CampusSync API Reference

Complete API documentation with request/response examples.

**Base URL:** `http://localhost:5000/api`

## 📑 Table of Contents
- [Authentication](#authentication)
- [Rooms](#rooms)
- [Bookings](#bookings)
- [Activities](#activities)
- [Tasks](#tasks)
- [Notifications](#notifications)
- [Users](#users)
- [Lost & Found](#lost--found)

---

## Authentication

### POST /auth/signup
Register a new user.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@mru.edu.in",
  "password": "password123",
  "role": "student"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c8b1f8e4c8a0",
    "name": "John Doe",
    "email": "john@mru.edu.in",
    "role": "student",
    "isEmailVerified": false
  },
  "verificationCode": "123456"
}
```

### POST /auth/login
Login existing user.

**Request:**
```json
{
  "email": "prachi@mru.edu.in",
  "password": "demo123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c8b1f8e4c8a0",
    "name": "Prachi Gautam",
    "email": "prachi@mru.edu.in",
    "role": "student",
    "department": "FSD 5",
    "phone": "+91 98765 43210",
    "profilePicture": "https://...",
    "isEmailVerified": true
  }
}
```

### POST /auth/verify-email
Verify email with OTP.

**Request:**
```json
{
  "email": "john@mru.edu.in",
  "code": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

### GET /auth/me
Get current user (requires auth).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "60d5ec49f1b2c8b1f8e4c8a0",
    "name": "Prachi Gautam",
    "email": "prachi@mru.edu.in",
    "role": "student",
    "department": "FSD 5"
  }
}
```

---

## Rooms

### GET /rooms
Get all rooms with optional filters.

**Query Parameters:**
- `block` - Filter by block (A, B, C, D, All)
- `type` - Filter by type (Classroom, Lab, etc.)
- `date` - Filter by availability date
- `time` - Filter by availability time

**Example:** `/rooms?block=A&type=Classroom`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "rooms": [
    {
      "_id": "60d5ec49f1b2c8b1f8e4c8a1",
      "roomNumber": "A-101",
      "block": "A",
      "type": "Classroom",
      "capacity": 60,
      "floor": 1,
      "amenities": ["Projector", "Whiteboard", "AC"],
      "image": "https://...",
      "isAvailable": true
    }
  ]
}
```

### GET /rooms/:id
Get single room details.

**Response:**
```json
{
  "success": true,
  "room": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a1",
    "roomNumber": "A-101",
    "block": "A",
    "type": "Classroom",
    "capacity": 60,
    "floor": 1,
    "amenities": ["Projector", "Whiteboard", "AC", "WiFi"],
    "features": ["Smart Board", "Sound System"],
    "description": "Modern classroom with smart board",
    "upcomingClasses": [
      {
        "subject": "Data Structures",
        "time": "9:00 AM - 10:30 AM",
        "teacher": "Prof. Kumar"
      }
    ]
  }
}
```

### GET /rooms/:id/availability
Check if room is available.

**Query Parameters:**
- `date` - Date string (required)
- `time` - Time slot (required)

**Example:** `/rooms/60d5ec49f1b2c8b1f8e4c8a1/availability?date=Mon, 20 Oct&time=10:00 AM – 12:00 PM`

**Response:**
```json
{
  "success": true,
  "available": true,
  "room": {
    "id": "60d5ec49f1b2c8b1f8e4c8a1",
    "roomNumber": "A-101",
    "block": "A",
    "type": "Classroom"
  }
}
```

---

## Bookings

### POST /bookings
Create a new booking (requires auth).

**Request:**
```json
{
  "room": "60d5ec49f1b2c8b1f8e4c8a1",
  "date": "Mon, 20 Oct",
  "timeSlot": "10:00 AM – 12:00 PM",
  "startTime": "10:00 AM",
  "endTime": "12:00 PM",
  "purpose": "Study / Group Work",
  "attendees": 5,
  "notes": "Group project meeting"
}
```

**Response:**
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
    "isUpcoming": true,
    "createdAt": "2024-10-18T10:00:00.000Z"
  }
}
```

### GET /bookings
Get user's bookings (requires auth).

**Query Parameters:**
- `status` - Filter by status (Pending, Confirmed, Cancelled, Completed)
- `isUpcoming` - Filter by upcoming (true/false)

**Response:**
```json
{
  "success": true,
  "count": 3,
  "bookings": [
    {
      "_id": "60d5ec49f1b2c8b1f8e4c8a2",
      "room": {
        "roomNumber": "A-101",
        "block": "A",
        "type": "Classroom"
      },
      "date": "Mon, 20 Oct",
      "timeSlot": "10:00 AM – 12:00 PM",
      "purpose": "Study / Group Work",
      "status": "Confirmed",
      "isUpcoming": true
    }
  ]
}
```

### DELETE /bookings/:id
Cancel a booking (requires auth).

**Response:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "booking": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a2",
    "status": "Cancelled",
    "cancelledAt": "2024-10-18T12:00:00.000Z"
  }
}
```

---

## Activities

### GET /activities
Get all activities.

**Query Parameters:**
- `category` - Filter by category (Workshop, Hackathon, Club, All)
- `status` - Filter by status (upcoming, ongoing, completed)
- `search` - Search in title and description

**Response:**
```json
{
  "success": true,
  "count": 3,
  "activities": [
    {
      "_id": "60d5ec49f1b2c8b1f8e4c8a3",
      "title": "Robotics Workshop",
      "description": "Learn basics of robotics",
      "category": "Workshop",
      "date": "Sat, 25 Oct",
      "time": "10:00 AM - 4:00 PM",
      "location": "Engineering Block - Lab 201",
      "organizer": "Robotics Club",
      "image": "https://...",
      "capacity": 30,
      "registeredUsers": ["60d5ec49f1b2c8b1f8e4c8a0"],
      "status": "upcoming"
    }
  ]
}
```

### POST /activities/:id/register
Register for an activity (requires auth).

**Response:**
```json
{
  "success": true,
  "message": "Successfully registered for activity",
  "activity": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a3",
    "title": "Robotics Workshop",
    "registeredUsers": ["60d5ec49f1b2c8b1f8e4c8a0", "..."]
  }
}
```

---

## Tasks

### POST /tasks
Create a new task (requires auth).

**Request:**
```json
{
  "title": "Need help with React Native",
  "description": "Having issues with navigation",
  "category": "Technical",
  "priority": "High",
  "isTeacherTask": false,
  "estimatedHours": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a4",
    "title": "Need help with React Native",
    "description": "Having issues with navigation",
    "category": "Technical",
    "priority": "High",
    "createdBy": {
      "_id": "60d5ec49f1b2c8b1f8e4c8a0",
      "name": "Prachi Gautam",
      "email": "prachi@mru.edu.in",
      "department": "FSD 5"
    },
    "status": "Open",
    "createdAt": "2024-10-18T10:00:00.000Z"
  }
}
```

### GET /tasks
Get all tasks (requires auth).

**Query Parameters:**
- `category` - Filter by category (Academic, Technical, Admin, All)
- `priority` - Filter by priority (Low, Medium, High)
- `status` - Filter by status (Open, In Progress, Completed)

**Response:**
```json
{
  "success": true,
  "count": 3,
  "tasks": [
    {
      "_id": "60d5ec49f1b2c8b1f8e4c8a4",
      "title": "Debugging Assistance",
      "description": "Need help debugging...",
      "category": "Technical",
      "priority": "High",
      "createdBy": {
        "name": "Amit Sharma",
        "department": "CSE Dept",
        "profilePicture": "https://..."
      },
      "status": "Open",
      "createdAt": "2024-10-18T10:00:00.000Z"
    }
  ]
}
```

### POST /tasks/:id/accept
Accept a task (requires auth).

**Response:**
```json
{
  "success": true,
  "message": "Task accepted successfully",
  "task": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a4",
    "status": "In Progress",
    "acceptedBy": {
      "name": "Prachi Gautam",
      "email": "prachi@mru.edu.in"
    },
    "acceptedAt": "2024-10-18T12:00:00.000Z"
  }
}
```

### GET /tasks/my-tasks
Get user's created and accepted tasks (requires auth).

**Response:**
```json
{
  "success": true,
  "createdTasks": {
    "count": 2,
    "tasks": [...]
  },
  "acceptedTasks": {
    "count": 1,
    "tasks": [...]
  }
}
```

---

## Notifications

### GET /notifications
Get user's notifications (requires auth).

**Query Parameters:**
- `isRead` - Filter by read status (true/false)
- `limit` - Limit results (default 50)

**Response:**
```json
{
  "success": true,
  "count": 5,
  "notifications": [
    {
      "_id": "60d5ec49f1b2c8b1f8e4c8a5",
      "type": "booking_confirmed",
      "title": "Room Booking Confirmed",
      "message": "Your booking for Room A-101 has been confirmed",
      "icon": "check-circle",
      "iconColor": "#0EA5E9",
      "iconBgColor": "#E0F2FE",
      "isRead": false,
      "createdAt": "2024-10-18T10:00:00.000Z"
    }
  ]
}
```

### PUT /notifications/:id/read
Mark notification as read (requires auth).

**Response:**
```json
{
  "success": true,
  "message": "Notification marked as read",
  "notification": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a5",
    "isRead": true
  }
}
```

### GET /notifications/unread/count
Get unread notification count (requires auth).

**Response:**
```json
{
  "success": true,
  "count": 3
}
```

---

## Users

### GET /users/profile
Get current user profile (requires auth).

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "60d5ec49f1b2c8b1f8e4c8a0",
    "name": "Prachi Gautam",
    "email": "prachi@mru.edu.in",
    "role": "student",
    "department": "FSD 5",
    "year": "FSD 5",
    "phone": "+91 98765 43210",
    "profilePicture": "https://...",
    "isEmailVerified": true,
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

### PUT /users/profile
Update user profile (requires auth).

**Request:**
```json
{
  "name": "Prachi Gautam Updated",
  "phone": "+91 98765 43211",
  "department": "Computer Science"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "user": {
    "id": "60d5ec49f1b2c8b1f8e4c8a0",
    "name": "Prachi Gautam Updated",
    "phone": "+91 98765 43211",
    "department": "Computer Science"
  }
}
```

---

## Lost & Found

### POST /lost-found
Report a lost or found item (requires auth).

**Request:**
```json
{
  "type": "lost",
  "itemName": "iPhone 13",
  "category": "Electronics",
  "description": "Black iPhone 13 with blue case",
  "location": "Library 2nd Floor",
  "date": "2024-10-18",
  "color": "Black",
  "contactPhone": "+91 98765 43210"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Lost item reported successfully",
  "item": {
    "_id": "60d5ec49f1b2c8b1f8e4c8a6",
    "type": "lost",
    "itemName": "iPhone 13",
    "category": "Electronics",
    "description": "Black iPhone 13 with blue case",
    "location": "Library 2nd Floor",
    "reportedBy": {
      "name": "Prachi Gautam",
      "phone": "+91 98765 43210"
    },
    "status": "active",
    "createdAt": "2024-10-18T10:00:00.000Z"
  }
}
```

### GET /lost-found
Get all lost/found items (requires auth).

**Query Parameters:**
- `type` - Filter by type (lost/found)
- `category` - Filter by category
- `status` - Filter by status (active, matched, resolved)

**Response:**
```json
{
  "success": true,
  "count": 2,
  "items": [
    {
      "_id": "60d5ec49f1b2c8b1f8e4c8a6",
      "type": "lost",
      "itemName": "iPhone 13",
      "category": "Electronics",
      "location": "Library 2nd Floor",
      "reportedBy": {
        "name": "Prachi Gautam"
      },
      "status": "active",
      "createdAt": "2024-10-18T10:00:00.000Z"
    }
  ]
}
```

---

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

### Common Error Codes

- `400` - Bad Request (validation error)
- `401` - Unauthorized (not logged in)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limits

Currently no rate limiting implemented. Recommended for production:
- 100 requests per 15 minutes per IP
- 1000 requests per hour per authenticated user

---

## Pagination

Endpoints that support pagination:
- GET /users (Admin only)

**Query Parameters:**
- `limit` - Results per page (default: 50)
- `page` - Page number (default: 1)

**Response includes:**
```json
{
  "count": 10,
  "total": 100,
  "page": 1,
  "pages": 10,
  "data": [...]
}
```

---

**For more details, see the complete README.md in the backend folder.**
