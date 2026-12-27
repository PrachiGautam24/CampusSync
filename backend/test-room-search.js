// Test room availability search
const mongoose = require('mongoose');
require('dotenv').config();
const Room = require('./models/Room');

async function testRoomSearch() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Simulate the search: Monday Dec 28, 10:00 AM - 12:00 PM, All Blocks
    const date = '2026-12-28'; // Monday
    const time = '10:00 AM – 12:00 PM';
    const block = undefined; // All blocks
    
    console.log('🔍 Search Parameters:');
    console.log(`   Date: ${date} (${new Date(date).toDateString()})`);
    console.log(`   Time: ${time}`);
    console.log(`   Block: ${block || 'All'}\n`);
    
    // Find all rooms
    const allRooms = await Room.find({}).limit(10);
    console.log(`📊 Total rooms in DB (sample 10): ${allRooms.length}`);
    
    // Check a room with classes
    const roomWithClasses = await Room.findOne({ 'upcomingClasses.0': { $exists: true } });
    
    if (roomWithClasses) {
      console.log(`\n📝 Sample Room: ${roomWithClasses.roomNumber}`);
      console.log(`   Block: ${roomWithClasses.block}`);
      console.log(`   Classes: ${roomWithClasses.upcomingClasses.length}`);
      console.log(`   First class:`);
      const cls = roomWithClasses.upcomingClasses[0];
      console.log(`      Subject: ${cls.subject}`);
      console.log(`      Time: ${cls.time}`);
      console.log(`      Start: ${cls.startTime}, End: ${cls.endTime}`);
      console.log(`      Day: ${cls.day}`);
      
      // Test time overlap
      const result = isRoomAvailableAtTime(roomWithClasses, time);
      console.log(`\n   Available at ${time}? ${result}`);
    }
    
    // Count available rooms
    const rooms = await Room.find({});
    let availableCount = 0;
    
    for (const room of rooms) {
      if (isRoomAvailableAtTime(room, time)) {
        availableCount++;
      }
    }
    
    console.log(`\n✅ Available rooms: ${availableCount} / ${rooms.length}`);
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

function isRoomAvailableAtTime(room, requestedTime) {
  if (!room.upcomingClasses || room.upcomingClasses.length === 0) {
    return true; // No classes scheduled, room is available
  }

  // Parse requested time (e.g., "10:00 AM – 12:00 PM")
  const timeParts = requestedTime.split('–').map(t => t.trim());
  if (timeParts.length !== 2) {
    console.log(`⚠️ Failed to parse time: "${requestedTime}"`);
    return true;
  }

  const [reqStart, reqEnd] = timeParts.map(parseTime);
  
  console.log(`   Requested: ${reqStart} - ${reqEnd} minutes (${formatMinutes(reqStart)} - ${formatMinutes(reqEnd)})`);

  // Check if any class conflicts with requested time
  for (const cls of room.upcomingClasses) {
    if (!cls.startTime || !cls.endTime) continue;

    const classStart = parseTime24(cls.startTime);
    const classEnd = parseTime24(cls.endTime);
    
    console.log(`   Class: ${classStart} - ${classEnd} minutes (${cls.startTime} - ${cls.endTime})`);

    // Check for overlap
    if (!(reqEnd <= classStart || reqStart >= classEnd)) {
      console.log(`   ❌ CONFLICT!`);
      return false; // Conflict found
    }
  }

  console.log(`   ✅ No conflicts`);
  return true; // No conflicts
}

function parseTime(timeStr) {
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;

  let hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function parseTime24(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatMinutes(mins) {
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  return `${hours}:${String(minutes).padStart(2, '0')}`;
}

testRoomSearch();
