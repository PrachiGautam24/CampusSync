/**
 * Test Data Helpers
 * Provides sample data for tests
 */

const mongoose = require('mongoose');

// Sample User Data
const validUser = {
  name: 'Test User',
  email: 'testuser@example.com',
  password: 'Test@123456',
  studentId: 'STU001',
  course: 'Computer Science',
  year: 3,
  phoneNumber: '+1234567890'
};

const adminUser = {
  name: 'Admin User',
  email: 'admin@example.com',
  password: 'Admin@123456',
  studentId: 'ADM001',
  role: 'admin',
  course: 'Administration',
  year: 4,
  phoneNumber: '+1234567891'
};

const invalidUsers = [
  {
    name: 'Invalid Email',
    email: 'invalid-email',
    password: 'Test@123456',
    studentId: 'STU002',
    course: 'CS',
    year: 1
  },
  {
    name: 'Weak Password',
    email: 'weakpass@example.com',
    password: '123',
    studentId: 'STU003',
    course: 'CS',
    year: 1
  },
  {
    name: 'Missing Required',
    email: 'missing@example.com',
    // Missing password
    studentId: 'STU004'
  }
];

// Sample Room Data
const validRoom = {
  roomNumber: 'TEST-101',
  name: 'Test Lab 101',
  block: 'T',
  floor: 1,
  type: 'Lab',
  capacity: 30,
  facilities: ['Projector', 'Whiteboard', 'AC'],
  status: 'Available'
};

const rooms = [
  {
    roomNumber: 'A-101',
    name: 'Lecture Hall A101',
    block: 'A',
    floor: 1,
    type: 'Lecture Hall',
    capacity: 100,
    facilities: ['Projector', 'Smart Board', 'AC', 'Mic System'],
    status: 'Available'
  },
  {
    roomNumber: 'B-201',
    name: 'Computer Lab B201',
    block: 'B',
    floor: 2,
    type: 'Lab',
    capacity: 40,
    facilities: ['Computers', 'Projector', 'AC'],
    status: 'Available'
  },
  {
    roomNumber: 'C-301',
    name: 'Tutorial Room C301',
    block: 'C',
    floor: 3,
    type: 'Tutorial',
    capacity: 25,
    facilities: ['Whiteboard', 'AC'],
    status: 'Occupied'
  }
];

// Sample Booking Data
const validBooking = {
  date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
  timeSlot: '09:00 AM – 10:00 AM',
  startTime: '09:00',
  endTime: '10:00',
  purpose: 'Study / Group Work'
};

const pastBooking = {
  date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
  timeSlot: '09:00 AM – 10:00 AM',
  startTime: '09:00',
  endTime: '10:00',
  purpose: 'Meeting'
};

const weekendBooking = {
  date: getNextSaturday(),
  timeSlot: '09:00 AM – 10:00 AM',
  startTime: '09:00',
  endTime: '10:00',
  purpose: 'Study / Group Work'
};

// Sample Task Data
const validTask = {
  title: 'Test Task',
  description: 'This is a test task description',
  category: 'Technical',
  priority: 'Medium',
  location: 'Block A',
  estimatedTime: '2 hours'
};

const tasks = [
  {
    title: 'Fix Lab Computer',
    description: 'Computer 15 in Lab B201 is not working',
    category: 'Technical',
    priority: 'High',
    location: 'Block B, Lab 201',
    estimatedTime: '1 hour'
  },
  {
    title: 'Clean Lecture Hall',
    description: 'Post-event cleaning required',
    category: 'Maintenance',
    priority: 'Medium',
    location: 'Block A, Hall 101',
    estimatedTime: '30 minutes'
  }
];

// Sample Activity Data
const validActivity = {
  title: 'Test Workshop',
  description: 'A test workshop event',
  category: 'Workshop',
  date: new Date(Date.now() + 86400000 * 7), // Next week
  startTime: '14:00',
  endTime: '16:00',
  venue: 'Block A, Hall 101',
  capacity: 50,
  organizer: 'Test Organizer'
};

// Sample Lost Item Data
const validLostItem = {
  itemName: 'Blue Water Bottle',
  category: 'Personal Items',
  description: 'Blue stainless steel water bottle with stickers',
  location: 'Block B, Floor 2',
  date: new Date(),
  status: 'Lost',
  imageUrl: 'https://example.com/image.jpg'
};

// Helper Functions
function getNextSaturday() {
  const today = new Date();
  const daysUntilSaturday = (6 - today.getDay() + 7) % 7 || 7;
  const saturday = new Date(today);
  saturday.setDate(today.getDate() + daysUntilSaturday);
  return saturday.toISOString().split('T')[0];
}

function getNextSunday() {
  const today = new Date();
  const daysUntilSunday = (7 - today.getDay()) % 7 || 7;
  const sunday = new Date(today);
  sunday.setDate(today.getDate() + daysUntilSunday);
  return sunday.toISOString().split('T')[0];
}

function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

function getYesterdayDate() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}

module.exports = {
  validUser,
  adminUser,
  invalidUsers,
  validRoom,
  rooms,
  validBooking,
  pastBooking,
  weekendBooking,
  validTask,
  tasks,
  validActivity,
  validLostItem,
  getNextSaturday,
  getNextSunday,
  getTomorrowDate,
  getYesterdayDate
};
