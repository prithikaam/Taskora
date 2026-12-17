import mongoose from 'mongoose';

mongoose.connection.on('connected', () => {
  console.info('[mongodb] Connected to MongoDB.');
});

mongoose.connection.on('disconnected', () => {
  console.warn('[mongodb] Connection to MongoDB was lost.');
});

mongoose.connection.on('error', (error) => {
  console.error(`[mongodb] Connection error: ${error.message}`);
});

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('A MongoDB connection string is required.');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
