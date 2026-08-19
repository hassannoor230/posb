const mongoose = require('mongoose');

const globalCache = global.__smartposMongo || (global.__smartposMongo = {
  connectionPromise: null,
});

const databaseError = () => {
  const error = new Error('Database connection failed');
  error.name = 'DatabaseConnectionError';
  error.statusCode = 503;
  return error;
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (globalCache.connectionPromise) return globalCache.connectionPromise;

  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    console.error('MongoDB connection failed: MONGODB_URI is not configured');
    throw databaseError();
  }

  globalCache.connectionPromise = mongoose.connect(uri, {
    family: 4,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    bufferCommands: false,
  })
    .then((connection) => {
      console.log(`MongoDB connected: ${connection.connection.host}`);
      return connection.connection;
    })
    .catch((error) => {
      console.error(`MongoDB connection failed: ${error.name}`);
      throw databaseError();
    })
    .finally(() => {
      globalCache.connectionPromise = null;
    });

  return globalCache.connectionPromise;
};

const databaseStatus = () => (mongoose.connection.readyState === 1 ? 'connected' : 'disconnected');

module.exports = { connectDB, databaseStatus };
