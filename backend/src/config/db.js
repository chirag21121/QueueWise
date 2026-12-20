import mongoose from 'mongoose';

const RETRY_INTERVAL_MS = 10_000;

const maskUri = (uri) => {
  try {
    const url = new URL(uri);
    if (url.password) url.password = '****';
    if (url.username) url.username = url.username.replace(/.(?=.{2})/g, '*');
    return url.toString();
  } catch {
    return '[invalid URI]';
  }
};

export const isConnected = () =>
  mongoose.connection.readyState === 1; // 1 = connected

let retryTimer = null;

const attempt = async (uri) => {
  // Clear any pending retry before starting a new attempt
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }

  try {
    await mongoose.connect(uri);
    const { host, name } = mongoose.connection;
    console.log(`MongoDB connected → ${host} / ${name}`);
  } catch (err) {
    const safe = err.message.replace(uri, maskUri(uri));
    console.error(`MongoDB connection failed: ${safe}`);
    console.log(`Retrying MongoDB connection in ${RETRY_INTERVAL_MS / 1000}s...`);
    retryTimer = setTimeout(() => attempt(uri), RETRY_INTERVAL_MS);
  }
};

export const connectDB = (uri) => {
  if (!uri) throw new Error('MONGO_URI is not defined in environment variables');
  attempt(uri);
};

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
  const uri = process.env.MONGO_URI;
  if (uri) {
    console.log(`Retrying MongoDB connection in ${RETRY_INTERVAL_MS / 1000}s...`);
    retryTimer = setTimeout(() => attempt(uri), RETRY_INTERVAL_MS);
  }
});

mongoose.connection.on('error', (err) =>
  console.error('MongoDB error:', err.message)
);

export const gracefulShutdown = async (signal) => {
  if (retryTimer) clearTimeout(retryTimer);
  console.log(`\n${signal} received — closing MongoDB connection`);
  await mongoose.connection.close();
  console.log('MongoDB connection closed');
};

export default connectDB;
