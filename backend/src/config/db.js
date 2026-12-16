import mongoose from 'mongoose';

let listenersRegistered = false;

export const connectDB = async () => {
  const uri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/bloom_and_bliss';

  if (!listenersRegistered) {
    listenersRegistered = true;
    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Runtime connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Connection lost. Waiting for database recovery...');
    });
    mongoose.connection.on('reconnected', () => {
      console.log('[MongoDB] Connection restored.');
    });
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error('\n[MongoDB] Connection failed:', err.message);
    if (err.message.includes('ECONNREFUSED') || err.message.includes('Server selection timed out')) {
      console.error(
        [
          '[MongoDB] Could not reach MongoDB at:',
          `  ${uri}`,
          'To fix this locally, start MongoDB in a separate terminal:',
          '  cd backend && npm run db',
          'Or update MONGODB_URI in backend/.env to point to your MongoDB Atlas cluster.\n',
        ].join('\n')
      );
    }
    throw err;
  }
};
