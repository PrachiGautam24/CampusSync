const mongoose = require('mongoose');
require('dotenv').config();
const edupageService = require('./services/edupageService');
const Room = require('./models/Room');

async function testWeekdaySync() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Fetch EduPage data
    console.log('📡 Fetching timetable from EduPage...');
    const tables = await edupageService.fetchTimetableData();
    
    // Transform with a Monday date (December 22, 2026 was Monday)
    const monday = new Date('2026-12-21'); // Monday
    console.log(`\n📅 Testing with date: ${monday.toDateString()}`);
    const rooms = await edupageService.transformToAppFormat(tables, monday);
    
    console.log(`\n📊 Processed ${rooms.length} rooms`);
    console.log(`   - Rooms with classes: ${rooms.filter(r => r.upcomingClasses.length > 0).length}`);
    console.log(`   - Available rooms: ${rooms.filter(r => r.isAvailable).length}`);
    
    // Show sample room with classes
    const roomWithClasses = rooms.find(r => r.upcomingClasses.length > 0);
    if (roomWithClasses) {
      console.log(`\n📝 Sample room with classes:`);
      console.log(`   Room: ${roomWithClasses.roomNumber}`);
      console.log(`   Classes: ${roomWithClasses.upcomingClasses.length}`);
      console.log(`   First class:`, roomWithClasses.upcomingClasses[0]);
    }
    
    // Update database
    console.log(`\n🔄 Updating database...`);
    let updatedCount = 0;
    let createdCount = 0;

    for (const roomData of rooms) {
      const existingRoom = await Room.findOne({ 
        $or: [
          { roomNumber: roomData.roomNumber },
          { roomNumber: roomData.roomNumber.toUpperCase() }
        ]
      });

      if (existingRoom) {
        existingRoom.upcomingClasses = roomData.upcomingClasses;
        existingRoom.isAvailable = roomData.isAvailable;
        existingRoom.lastSynced = new Date();
        await existingRoom.save();
        updatedCount++;
      } else {
        await Room.create({
          ...roomData,
          floor: 1,
          amenities: ['Projector', 'Whiteboard'],
          lastSynced: new Date()
        });
        createdCount++;
      }
    }

    console.log(`✅ Database updated:`);
    console.log(`   - Updated: ${updatedCount} rooms`);
    console.log(`   - Created: ${createdCount} rooms`);
    
    // Verify
    const totalRooms = await Room.countDocuments();
    const roomsWithClasses = await Room.countDocuments({
      'upcomingClasses.0': { $exists: true }
    });
    
    console.log(`\n📊 Final database state:`);
    console.log(`   - Total rooms: ${totalRooms}`);
    console.log(`   - Rooms with classes: ${roomsWithClasses}`);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
  }
}

testWeekdaySync();
