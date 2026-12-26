const mongoose = require('mongoose');
require('dotenv').config();
const Room = require('./models/Room');

async function checkHT03() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const room = await Room.findOne({ roomNumber: 'HT03' });
    
    if (room) {
      console.log(`📝 Room: ${room.roomNumber}`);
      console.log(`   Block: ${room.block}`);
      console.log(`   Type: ${room.type}`);
      console.log(`   Available: ${room.isAvailable}`);
      console.log(`   Classes: ${room.upcomingClasses.length}`);
      console.log(`\n📚 Classes:`);
      room.upcomingClasses.forEach((cls, index) => {
        console.log(`\n   ${index + 1}. ${cls.subject}`);
        console.log(`      Time: ${cls.time}`);
        console.log(`      Teacher: ${cls.teacher}`);
        console.log(`      Class: ${cls.className}`);
      });
    } else {
      console.log('❌ Room HT03 not found');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkHT03();
