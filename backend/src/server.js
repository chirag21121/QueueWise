import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import connectDB, { gracefulShutdown, isConnected } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import tokenRoutes from './routes/tokenRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isDev = process.env.NODE_ENV !== 'production';

// Security headers
app.use(helmet());

// Request logging (dev only)
if (isDev) app.use(morgan('dev'));

// Rate limiting — relaxed in development, strict in production
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isDev ? 1000 : 100,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => isDev, // bypass entirely in development
    message: { status: 'error', message: 'Too many requests, please try again later.' },
  })
);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// ── DB availability guard — applied only to data routes ───────────────────────
const requireDB = (_req, res, next) => {
  if (!isConnected()) {
    return res.status(503).json({
      status: 'error',
      message: 'Service temporarily unavailable. Please try again shortly.',
    });
  }
  next();
};

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'QueueWise API is running',
    db: isConnected() ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth',   requireDB, authRoutes);
app.use('/api/queues', requireDB, queueRoutes);
app.use('/api/tokens', requireDB, tokenRoutes);

// ── Centralised error handler ─────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  const status = err.status ?? err.statusCode ?? 500;
  console.error(`[${status}] ${err.message}`);
  res.status(status).json({
    status: 'error',
    message: isDev ? err.message : 'Internal server error',
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const server = app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);

// Begin connecting — retries automatically, never crashes the process
connectDB(process.env.MONGO_URI);

const shutdown = async (signal) => {
  await gracefulShutdown(signal);
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGINT',  () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
