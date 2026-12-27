const mongoose = require('mongoose');
require('dotenv').config();
const Room = require('./models/Room');

async function copyDatabase() {
  try {
    console.log('📊 Database Migration Tool\n');
    
    // Current database (localhost uses this)
    const currentURI = process.env.MONGODB_URI;
    console.log('Current MongoDB URI:', currentURI);
    console.log('Database name:', currentURI.split('/').pop().split('?')[0]);
    
    // Connect to current database
    await mongoose.connect(currentURI);
    console.log('\n✅ Connected to source database\n');
    
    // Get all data
    const rooms = await Room.find({});
    console.log(`📦 Found ${rooms.length} rooms in source database`);
    console.log(`   - Rooms with schedules: ${rooms.filter(r => r.upcomingClasses?.length > 0).length}`);
    
    // Show sample data
    if (rooms.length > 0) {
      const sampleRoom = rooms[0];
      console.log(`\n📝 Sample room: ${sampleRoom.roomNumber}`);
      console.log(`   Block: ${sampleRoom.block}`);
      console.log(`   Classes: ${sampleRoom.upcomingClasses?.length || 0}`);
    }
    
    // Export data to JSON file for backup
    const fs = require('fs');
    const exportData = {
      rooms: rooms.map(room => room.toObject()),
      exportedAt: new Date(),
      totalRooms: rooms.length
    };
    
    fs.writeFileSync('database-backup.json', JSON.stringify(exportData, null, 2));
    console.log('\n💾 Data backed up to: database-backup.json');
    
    console.log('\n' + '='.repeat(60));
    console.log('TO COPY DATA TO ANOTHER DATABASE:');
    console.log('='.repeat(60));
    console.log('1. Update MONGODB_URI in backend/.env to target database');
    console.log('2. Run: node restore-database.js');
    console.log('='.repeat(60));
    
    await mongoose.disconnect();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

copyDatabase();
