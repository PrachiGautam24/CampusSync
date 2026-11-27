const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Room = require('../models/Room');
const Activity = require('../models/Activity');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/campussync';

// Sample data
const users = [
  {
    name: 'Prachi Gautam',
    email: 'prachi@mru.edu.in',
    password: 'demo123',
    role: 'student',
    department: 'FSD 5',
    year: 'FSD 5',
    phone: '+91 98765 43210',
    profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
    isEmailVerified: true
  },
  {
    name: 'Dr. Rajesh Kumar',
    email: 'rajesh@mru.edu.in',
    password: 'teacher123',
    role: 'teacher',
    department: 'Computer Science',
    phone: '+91 98765 43211',
    profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
    isEmailVerified: true
  },
  {
    name: 'Amit Sharma',
    email: 'amit@mru.edu.in',
    password: 'student123',
    role: 'student',
    department: 'CSE Dept',
    year: 'B.Tech 3rd Year',
    phone: '+91 98765 43212',
    profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
    isEmailVerified: true
  }
];

const rooms = [
  {
    roomNumber: 'A-101',
    block: 'A',
    type: 'Classroom',
    capacity: 60,
    floor: 1,
    amenities: ['Projector', 'Whiteboard', 'AC', 'WiFi'],
    features: ['Smart Board', 'Sound System'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    description: 'Modern classroom with smart board and audio system',
    upcomingClasses: [
      { subject: 'Data Structures', time: '9:00 AM - 10:30 AM', teacher: 'Prof. Kumar' },
      { subject: 'Algorithms', time: '2:00 PM - 3:30 PM', teacher: 'Dr. Sharma' }
    ]
  },
  {
    roomNumber: 'A-102',
    block: 'A',
    type: 'Lab',
    capacity: 40,
    floor: 1,
    amenities: ['Computers', 'Projector', 'AC', 'WiFi'],
    features: ['45 Workstations', 'High-speed Internet'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    description: 'Computer lab with latest equipment'
  },
  {
    roomNumber: 'A-104',
    block: 'A',
    type: 'Study Room',
    capacity: 15,
    floor: 1,
    amenities: ['Whiteboard', 'WiFi', 'AC'],
    features: ['Quiet Environment', 'Group Study Tables'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    description: 'Quiet study room for group work'
  },
  {
    roomNumber: 'B-201',
    block: 'B',
    type: 'Seminar Hall',
    capacity: 100,
    floor: 2,
    amenities: ['Projector', 'Microphone', 'AC', 'WiFi', 'Sound System'],
    features: ['Stage', 'Theatre Seating', 'Audio-Visual Equipment'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    description: 'Large seminar hall for events and presentations'
  },
  {
    roomNumber: 'B-203',
    block: 'B',
    type: 'Conference Room',
    capacity: 25,
    floor: 2,
    amenities: ['Projector', 'Whiteboard', 'AC', 'WiFi', 'Video Conferencing'],
    features: ['Round Table Setup', 'High-speed Internet'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    description: 'Professional conference room with video conferencing'
  },
  {
    roomNumber: 'C-301',
    block: 'C',
    type: 'Classroom',
    capacity: 50,
    floor: 3,
    amenities: ['Projector', 'Whiteboard', 'AC', 'WiFi'],
    features: ['Natural Lighting', 'Comfortable Seating'],
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    description: 'Spacious classroom with natural lighting'
  }
];

const activities = [
  {
    title: 'Robotics Workshop',
    description: 'Learn basics of robotics and automation. Build your own robot!',
    category: 'Workshop',
    date: 'Sat, 25 Oct',
    time: '10:00 AM - 4:00 PM',
    location: 'Engineering Block - Lab 201',
    organizer: 'Robotics Club',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800',
    capacity: 30,
    tags: ['robotics', 'automation', 'hands-on'],
    status: 'upcoming',
    contactEmail: 'robotics@mru.edu.in'
  },
  {
    title: 'Hackathon 2025',
    description: '24-hour coding marathon. Build innovative solutions and win prizes!',
    category: 'Hackathon',
    date: 'Fri, 1 Nov - Sat, 2 Nov',
    time: '6:00 PM - 6:00 PM',
    location: 'Main Auditorium',
    organizer: 'Tech Club',
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
    capacity: 100,
    tags: ['coding', 'competition', 'prizes'],
    status: 'upcoming',
    contactEmail: 'hackathon@mru.edu.in'
  },
  {
    title: 'Design Thinking Workshop',
    description: 'Master the art of design thinking and problem solving',
    category: 'Workshop',
    date: 'Sun, 27 Oct',
    time: '2:00 PM - 5:00 PM',
    location: 'Seminar Hall B',
    organizer: 'Innovation Cell',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800',
    capacity: 50,
    tags: ['design', 'innovation', 'creative'],
    status: 'upcoming',
    contactEmail: 'innovation@mru.edu.in'
  }
];

const seedDatabase = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Room.deleteMany({});
    await Activity.deleteMany({});
    await Task.deleteMany({});
    await Notification.deleteMany({});
    console.log('✅ Existing data cleared');

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = await User.create(users);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create rooms
    console.log('🏢 Creating rooms...');
    const createdRooms = await Room.create(rooms);
    console.log(`✅ Created ${createdRooms.length} rooms`);

    // Create activities
    console.log('🎯 Creating activities...');
    const createdActivities = await Activity.create(activities);
    console.log(`✅ Created ${createdActivities.length} activities`);

    // Create sample tasks
    console.log('📋 Creating tasks...');
    const tasks = [
      {
        title: 'Debugging Assistance',
        description: 'Need help debugging a complex React Native issue with navigation.',
        category: 'Technical',
        priority: 'High',
        createdBy: createdUsers[2]._id,
        department: 'CSE Dept',
        isTeacherTask: false,
        status: 'Open'
      },
      {
        title: 'Notes Sharing',
        description: 'Looking for Data Structures notes from last semester.',
        category: 'Academic',
        priority: 'Medium',
        createdBy: createdUsers[0]._id,
        department: 'ECE Dept',
        isTeacherTask: false,
        status: 'Open'
      },
      {
        title: 'Project Guidance',
        description: 'Need guidance on AI/ML project implementation.',
        category: 'Academic',
        priority: 'Medium',
        createdBy: createdUsers[2]._id,
        department: 'AI & ML',
        isTeacherTask: true,
        status: 'Open'
      }
    ];
    const createdTasks = await Task.create(tasks);
    console.log(`✅ Created ${createdTasks.length} tasks`);

    // Create sample notifications for Prachi
    console.log('🔔 Creating notifications...');
    const notifications = [
      {
        user: createdUsers[0]._id,
        type: 'booking_confirmed',
        title: 'Room Booking Confirmed',
        message: 'Your booking for Room A-101 on Mon, 20 Oct has been confirmed.',
        icon: 'check-circle',
        iconColor: '#0EA5E9',
        iconBgColor: '#E0F2FE',
        priority: 'medium'
      },
      {
        user: createdUsers[0]._id,
        type: 'event_reminder',
        title: 'Event Reminder',
        message: 'Robotics Workshop starts tomorrow at 10:00 AM',
        icon: 'calendar',
        iconColor: '#EC4899',
        iconBgColor: '#FCE7F3',
        priority: 'high'
      },
      {
        user: createdUsers[0]._id,
        type: 'task_accepted',
        title: 'Task Accepted',
        message: 'Amit has accepted your task "Notes Sharing"',
        icon: 'user-check',
        iconColor: '#EC4899',
        iconBgColor: '#FCE7F3',
        priority: 'medium'
      },
      {
        user: createdUsers[0]._id,
        type: 'lost_item_match',
        title: 'Possible Match - Lost & Found',
        message: 'Someone reported finding an item matching your description',
        icon: 'search',
        iconColor: '#F59E0B',
        iconBgColor: '#FEF3C7',
        priority: 'high'
      },
      {
        user: createdUsers[0]._id,
        type: 'timetable_update',
        title: 'Timetable Updated',
        message: 'Your Monday schedule has been updated. Check it out!',
        icon: 'clock',
        iconColor: '#8B5CF6',
        iconBgColor: '#EDE9FE',
        priority: 'low'
      }
    ];
    const createdNotifications = await Notification.create(notifications);
    console.log(`✅ Created ${createdNotifications.length} notifications`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users: ${createdUsers.length}`);
    console.log(`   Rooms: ${createdRooms.length}`);
    console.log(`   Activities: ${createdActivities.length}`);
    console.log(`   Tasks: ${createdTasks.length}`);
    console.log(`   Notifications: ${createdNotifications.length}`);
    console.log('\n👤 Test Accounts:');
    console.log('   Student: prachi@mru.edu.in / demo123');
    console.log('   Teacher: rajesh@mru.edu.in / teacher123');
    console.log('   Student: amit@mru.edu.in / student123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
