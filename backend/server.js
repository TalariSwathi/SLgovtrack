// ═══════════════════════════════════════════════════
// server.js  – SLGovTrack Backend  v3
// ═══════════════════════════════════════════════════
'use strict';

const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// ── SECURITY MIDDLEWARE ──────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// ── CORS ─────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://127.0.0.1:5500',
  'http://127.0.0.1:5500',
  'http://localhost:5500',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'null'   // file:// opened HTML pages
];
app.use(cors({
  origin     : (origin, cb) => cb(null, true),   // allow all in dev
  credentials: true,
  methods    : ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization','X-Admin-Key']
}));
app.options('*', cors());

// ── GLOBAL RATE LIMITER ──────────────────────────
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max     : 500,
  message : { success: false, message: 'Too many requests. Try again in 15 minutes.' }
}));

// ════════════════════════════════════════════════
// MONGODB – robust connection with auto-reconnect
// ════════════════════════════════════════════════
const MONGO_OPTS = {
  serverSelectionTimeoutMS: 8000,
  socketTimeoutMS         : 45000,
  retryWrites             : true,
  retryReads              : true,
  maxPoolSize             : 10,
};

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, MONGO_OPTS);
    console.log('✅ MongoDB connected:', process.env.MONGO_URI);
  } catch (err) {
    console.warn('⚠️  MongoDB not connected:', err.message);
    console.log('   Running in STATIC DATA mode — scraper will retry DB every 30s\n');
  }
};

// Reconnect on disconnect
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected — retrying in 5s...');
  setTimeout(connectDB, 5000);
});
mongoose.connection.on('error', (err) => {
  console.error('MongoDB error:', err.message);
});
mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected');
});

connectDB();

// ── ROUTES ───────────────────────────────────────
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/jobs',          require('./routes/jobs'));
app.use('/api/users',         require('./routes/users'));
app.use('/api/alerts',        require('./routes/alerts'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/scraper',       require('./routes/scraper'));

// ── HEALTH CHECK ─────────────────────────────────
app.get('/', (req, res) => res.json({
  success  : true,
  name     : '🏛️ SLGovTrack API',
  version  : '3.0.0',
  status   : 'Running',
  db       : mongoose.connection.readyState === 1 ? 'MongoDB Connected' : 'Static Mode',
  endpoints: {
    auth         : 'POST /api/auth/send-otp | POST /api/auth/signup | POST /api/auth/login',
    jobs         : 'GET /api/jobs | GET /api/jobs/:id | GET /api/jobs/trending | GET /api/jobs/stats',
    users        : 'GET /api/users/me | POST /api/users/save-job/:id',
    alerts       : 'POST /api/alerts/subscribe | POST /api/alerts/test-sms',
    notifications: 'GET /api/notifications/settings | PATCH /api/notifications/settings',
    scraper      : 'POST /api/scraper/run (admin) | GET /api/scraper/status | GET /api/scraper/logs',
  }
}));

app.get('/api/health', (req, res) => res.json({
  success  : true,
  uptime   : Math.floor(process.uptime()) + 's',
  db       : mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  dbState  : ['disconnected','connected','connecting','disconnecting'][mongoose.connection.readyState],
  timestamp: new Date().toISOString()
}));

// ── 404 ───────────────────────────────────────────
app.use('*', (req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

// ── ERROR HANDLER ─────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('Server error:', err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// ── START SERVER ──────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║   🏛️  SLGovTrack Backend  v3.0       ║');
  console.log('╠══════════════════════════════════════╣');
  console.log(`║  Server  : http://localhost:${PORT}      ║`);
  console.log(`║  Mode    : ${(process.env.NODE_ENV || 'development').padEnd(26)}║`);
  console.log('╠══════════════════════════════════════╣');
  console.log('║  Key Endpoints:                      ║');
  console.log('║  GET  /api/jobs                      ║');
  console.log('║  GET  /api/jobs/stats                ║');
  console.log('║  POST /api/auth/send-otp             ║');
  console.log('║  POST /api/scraper/run               ║');
  console.log('║  GET  /api/scraper/logs              ║');
  console.log('╚══════════════════════════════════════╝');
  console.log('');

  // Start cron scheduler (with 3s delay to let DB connect first)
  setTimeout(() => {
    try {
      const { startScheduler } = require('./cron/scheduler');
      startScheduler();
    } catch (e) {
      console.warn('⚠️  Scheduler not started:', e.message);
    }
  }, 3000);
});

module.exports = app;
