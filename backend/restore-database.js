const mongoose = require('mongoose');
require('dotenv').config();
const Room = require('./models/Room');
const fs = require('fs');

async function restoreDatabase() {
  try {
    console.log('🔄 Database Restore Tool\n');
    
    // Check if backup exists
    if (!fs.existsSync('database-backup.json')) {
      console.error('❌ No backup found! Run copy-database.js first.');
      process.exit(1);
    }
    
    // Load backup data
    const backupData = JSON.parse(fs.readFileSync('database-backup.json', 'utf8'));
    console.log(`📦 Loaded backup from: ${new Date(backupData.exportedAt).toLocaleString()}`);
    console.log(`   Total rooms: ${backupData.totalRooms}\n`);
    
    // Current database (target)
    const targetURI = process.env.MONGODB_URI;
    console.log('Target MongoDB URI:', targetURI);
    console.log('Target database:', targetURI.split('/').pop().split('?')[0]);
    
    // Connect to target database
    await mongoose.connect(targetURI);
    console.log('\n✅ Connected to target database\n');
    
    // Check existing data
    const existingRooms = await Room.countDocuments();
    console.log(`📊 Existing rooms in target: ${existingRooms}`);
    
    if (existingRooms > 0) {
      console.log('\n⚠️  WARNING: Target database has existing rooms!');
      console.log('Options:');
      console.log('1. Delete all existing rooms and restore fresh');
      console.log('2. Keep existing rooms and add new ones');
      console.log('\nFor safety, this script will KEEP existing and ADD new rooms.');
      console.log('To delete all first, run: await Room.deleteMany({}) in MongoDB\n');
    }
    
    // Restore rooms
    let created = 0;
    let updated = 0;
    let skipped = 0;
    
    console.log('🔄 Restoring rooms...');
    
    for (const roomData of backupData.rooms) {
      const existing = await Room.findOne({ roomNumber: roomData.roomNumber });
      
      if (existing) {
        // Update existing room
        await Room.findByIdAndUpdate(existing._id, roomData);
        updated++;
      } else {
        // Create new room
        await Room.create(roomData);
        created++;
      }
    }
    
    console.log('\n✅ Restore complete!');
    console.log(`   Created: ${created} rooms`);
    console.log(`   Updated: ${updated} rooms`);
    console.log(`   Total in target: ${await Room.countDocuments()}\n`);
    
    // Verify
    const roomsWithClasses = await Room.countDocuments({
      'upcomingClasses.0': { $exists: true }
    });
    console.log(`📚 Rooms with schedules: ${roomsWithClasses}`);
    
    await mongoose.disconnect();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

restoreDatabase();
