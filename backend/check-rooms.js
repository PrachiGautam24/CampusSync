const mongoose = require('mongoose');
const Room = require('./models/Room');

const MONGODB_URI = 'mongodb+srv://bhavikaahuja495_db_user:YZ2rkIaec1WZpwyl@cluster0.t0xayxw.mongodb.net/campussync';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    
    const totalRooms = await Room.countDocuments();
    const roomsWithClasses = await Room.countDocuments({ 
      'upcomingClasses.0': { $exists: true } 
    });
    
    console.log(`📊 Total rooms: ${totalRooms}`);
    console.log(`📚 Rooms with classes: ${roomsWithClasses}`);
    
    // Show sample room
    const sampleRoom = await Room.findOne().limit(1);
    if (sampleRoom) {
      console.log('\n📝 Sample room:');
      console.log(`  Room: ${sampleRoom.roomNumber}`);
      console.log(`  Block: ${sampleRoom.block}`);
      console.log(`  Classes: ${sampleRoom.upcomingClasses?.length || 0}`);
      if (sampleRoom.upcomingClasses?.length > 0) {
        console.log(`  First class: ${JSON.stringify(sampleRoom.upcomingClasses[0], null, 2)}`);
      }
    }
    
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
