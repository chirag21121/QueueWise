import mongoose from 'mongoose';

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

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  await mongoose.connect(uri);

  const { host, port, name } = mongoose.connection;
  console.log(`MongoDB connected → ${host}${port ? ':' + port : ''} / ${name}`);
};

mongoose.connection.on('disconnected', () =>
  console.warn('MongoDB disconnected')
);

mongoose.connection.on('error', (err) =>
  console.error('MongoDB error:', err.message)
);

export default connectDB;
