const { configureDns } = require('./dns');
configureDns();

const mongoose = require('mongoose');
const { MONGODB_URI, NODE_ENV } = require('./env');

mongoose.set('strictQuery', true);

function normalizeMongoUri(uri) {
  if (!uri) {
    return uri;
  }

  const schemeIndex = uri.indexOf('://');
  if (schemeIndex < 0) {
    return uri;
  }

  const protocol = uri.slice(0, schemeIndex);
  const rest = uri.slice(schemeIndex + 3);
  const separatorIndex = rest.lastIndexOf('@');
  if (separatorIndex < 0) {
    return uri;
  }

  const credentials = rest.slice(0, separatorIndex);
  const hostAndOptions = rest.slice(separatorIndex + 1);
  const credentialSeparator = credentials.indexOf(':');
  if (credentialSeparator < 0) {
    return uri;
  }

  const username = credentials.slice(0, credentialSeparator);
  let password = credentials.slice(credentialSeparator + 1);
  try {
    password = decodeURIComponent(password);
  } catch {
    // Keep the raw password when it is not already URI-encoded.
  }

  const queryIndex = hostAndOptions.indexOf('?');
  const hostSection = queryIndex >= 0 ? hostAndOptions.slice(0, queryIndex) : hostAndOptions;
  const query = queryIndex >= 0 ? hostAndOptions.slice(queryIndex) : '';
  const slashIndex = hostSection.indexOf('/');
  const host = slashIndex >= 0 ? hostSection.slice(0, slashIndex) : hostSection;
  const configuredDatabase = slashIndex >= 0 ? hostSection.slice(slashIndex + 1) : '';
  const database = configuredDatabase || 'gotrip';

  return `${protocol}://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}/${database}${query}`;
}

const mongoOptions = {
  serverSelectionTimeoutMS: 10000,
  autoIndex: NODE_ENV !== 'production',
  maxPoolSize: 10,
  socketTimeoutMS: 45000,
  family: 4,
  retryWrites: true,
  retryReads: true
};

async function seedDemoUsers() {
  const { Traveller, Driver, Guide } = require('../models');
  const password = 'password123';

  if (!await Traveller.exists({ email: 'traveller@example.com' })) {
    await Traveller.create({ name: 'Aarohi Sharma', email: 'traveller@example.com', phone: '+91 90000 00001', password, role: 'traveller' });
  }
  if (!await Traveller.exists({ email: 'admin@example.com' })) {
    await Traveller.create({ name: 'Nikhil Verma', email: 'admin@example.com', phone: '+91 90000 00004', password, role: 'admin' });
  }
  if (!await Driver.exists({ email: 'driver@example.com' })) {
    await Driver.create({ driverId: 'DRV-DEMO', name: 'Meera Rao', email: 'driver@example.com', phone: '+91 90000 00002', password, licenseNumber: 'LIC-DEMO', vehicleNumber: 'KA-DEMO', vehicleType: 'Sedan', role: 'driver' });
  }
  if (!await Guide.exists({ email: 'guide@example.com' })) {
    await Guide.create({ guideId: 'GUID-DEMO', name: 'Sowmya Reddy', email: 'guide@example.com', phone: '+91 90000 00003', password, governmentId: 'GOV-DEMO', languages: ['English', 'Hindi'], experience: 3, role: 'guide' });
  }

  console.log('Demo accounts ready in MongoDB');
}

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
    await mongoose.connect(normalizeMongoUri(MONGODB_URI), mongoOptions);
    if (NODE_ENV !== 'production') {
      await seedDemoUsers();
    }
  } catch (error) {
    const errorMessage = error.message || '';
    const canUseLocalFallback = NODE_ENV !== 'production' &&
      (
        error.code === 'ENOTFOUND' ||
        errorMessage.includes('ENOTFOUND') ||
        errorMessage.includes('querySrv')
      );

    if (!canUseLocalFallback) {
      console.error('MongoDB connection failed:', error.message);
      throw error;
    }

    console.warn('MongoDB Atlas SRV resolution failed. Starting an ephemeral local MongoDB for development...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const memoryServer = await MongoMemoryServer.create({
      binary: { version: '7.0.14', platform: 'win32', arch: 'x64' }
    });
    await mongoose.connect(memoryServer.getUri(), mongoOptions);
    await seedDemoUsers();

    mongoose.connection.once('disconnected', async () => {
      await memoryServer.stop().catch(() => {});
    });
  }
}

module.exports = { connectDatabase };
