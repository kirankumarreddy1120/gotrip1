const { configureDns } = require('./dns');
configureDns();

const mongoose = require('mongoose');
const { MONGODB_URI } = process.env;

mongoose.set('strictQuery', true);

const mongoOptions = {
  serverSelectionTimeoutMS: 10000,
  autoIndex: process.env.NODE_ENV !== 'production',
  maxPoolSize: 10,
  socketTimeoutMS: 45000,
  family: 4,
  retryWrites: true,
  retryReads: true
};

async function connectDatabase() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined');
  }

  mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB Atlas Connected Successfully');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. Attempting to reconnect...');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected successfully');
  });

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });

  try {
    await mongoose.connect(MONGODB_URI, mongoOptions);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
}

module.exports = { connectDatabase };
