const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

console.log('🔄 Testing MongoDB Atlas connection...');
console.log('📡 Connecting to:', MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@'));

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Successfully connected to MongoDB Atlas!');
    console.log('📊 Database:', mongoose.connection.db.databaseName);
    console.log('🌐 Host:', mongoose.connection.host);
    console.log('');
    console.log('🎉 Connection test passed! You can now:');
    console.log('   1. Run: npm run seed (to populate database)');
    console.log('   2. Run: npm run dev (to start the server)');
    
    mongoose.connection.close();
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ MongoDB Atlas connection failed!');
    console.error('Error:', err.message);
    console.log('');
    console.log('🔍 Troubleshooting:');
    console.log('   1. Check if your IP is whitelisted in MongoDB Atlas');
    console.log('   2. Verify username and password are correct');
    console.log('   3. Ensure the database user has proper permissions');
    console.log('   4. Check if the cluster is running');
    
    process.exit(1);
  });
