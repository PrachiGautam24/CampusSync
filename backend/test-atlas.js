const mongoose = require('mongoose');

const uri = 'mongodb+srv://bhavikaahuja495_db_user:1Nx3AC2Mz5GOyyLX@cluster0.cbqknyl.mongodb.net/campussync?retryWrites=true&w=majority';

console.log('Testing MongoDB Atlas connection...');
console.log('URI:', uri.replace(/:[^:@]+@/, ':****@')); // Hide password

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
})
.then(async () => {
  console.log('✅ Connected to MongoDB Atlas successfully!');
  
  // List collections
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('\n📁 Collections in database:');
  collections.forEach(col => console.log('  -', col.name));
  
  // Count documents in some collections
  if (collections.length > 0) {
    console.log('\n📊 Document counts:');
    for (const col of collections) {
      const count = await mongoose.connection.db.collection(col.name).countDocuments();
      console.log(`  - ${col.name}: ${count} documents`);
    }
  }
  
  await mongoose.connection.close();
  console.log('\n✅ Connection closed');
  process.exit(0);
})
.catch(err => {
  console.error('\n❌ Connection failed:', err.message);
  console.error('\nPossible causes:');
  console.error('1. Firewall blocking MongoDB Atlas (port 27017)');
  console.error('2. VPN or proxy interference');
  console.error('3. Network security restrictions');
  console.error('4. Invalid credentials');
  console.error('5. Cluster paused or deleted');
  process.exit(1);
});

// Set timeout
setTimeout(() => {
  console.error('\n⏱️ Connection timeout (10 seconds)');
  process.exit(1);
}, 10000);
