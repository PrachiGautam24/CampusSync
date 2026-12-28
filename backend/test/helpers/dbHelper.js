/**
 * Database Helper for Tests
 * Manages test database connection and cleanup
 */

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

/**
 * Connect to in-memory MongoDB instance
 */
const connect = async () => {
  // Use in-memory database for tests
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  const mongooseOpts = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  };

  await mongoose.connect(uri, mongooseOpts);
  console.log('✅ Connected to in-memory test database');
};

/**
 * Close database connection and stop in-memory server
 */
const closeDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
  console.log('✅ Closed test database connection');
};

/**
 * Clear all collections in database
 */
const clearDatabase = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
};

/**
 * Drop all collections
 */
const dropCollections = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    try {
      await collection.drop();
    } catch (error) {
      // Ignore errors (collection might not exist)
      if (error.message !== 'ns not found') {
        throw error;
      }
    }
  }
};

module.exports = {
  connect,
  closeDatabase,
  clearDatabase,
  dropCollections
};
