// ═══════════════════════════════════════════════════
// server.js  – SLGovTrack Backend (Complete v2)
// ═══════════════════════════════════════════════════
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
  'null'   // file:// opened HTML
];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(null, true); // allow all in dev
  },
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.options('*', cors());

// ── GLOBAL RATE LIMITER ──────────────────────────
app.use('/api/', rateLimit({
  windowMs : 15 * 60 * 1000,
  max      : 200,
  message  : { success: false, message: 'Too many requests. Try again in 15 minutes.' }
}));

// ── DATABASE ─────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected:', process.env.MONGO_URI))
  .catch(err => {
    console.warn('⚠️  MongoDB not connected:', err.message);
    console.log('   Running in STATIC DATA mode (no DB required)\n');
  });

// ── ROUTES ───────────────────────────────────────
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/jobs',          require('./routes/jobs'));
app.use('/api/users',         require('./routes/users'));
app.use('/api/alerts',        require('./routes/alerts'));
app.use('/api/notifications', require('./routes/notifications'));

// ── HEALTH CHECK ─────────────────────────────────
app.get('/', (req, res) => res.json({
  success  : true,
  name     : '🏛️ SLGovTrack API',
  version  : '2.0.0',
  status   : 'Running',
  db       : mongoose.connection.readyState === 1 ? 'MongoDB Connected' : 'Static Mode (no DB)',
  endpoints: {
    auth          : 'POST /api/auth/send-otp  |  POST /api/auth/signup  |  POST /api/auth/login',
    jobs          : 'GET /api/jobs  |  GET /api/jobs/:id  |  GET /api/jobs/trending',
    users         : 'GET /api/users/me  |  POST /api/users/save-job/:id',
    alerts        : 'POST /api/alerts/subscribe  |  POST /api/alerts/test-sms',
    notifications : 'GET /api/notifications/settings  |  PATCH /api/notifications/settings',
  }
}));

app.get('/api/health', (req, res) => res.json({
  success   : true,
  uptime    : Math.floor(process.uptime()) + 's',
  db        : mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  timestamp : new Date().toISOString()
}));

// ── 404 ───────────────────────────────────────────
app.use('*', (req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));

// ── ERROR HANDLER ─────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// ── START SERVER ──────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║   🏛️  SLGovTrack Backend  v2.0       ║');
  console.log('╠══════════════════════════════════════╣');
  console.log(`║  Server  : http://localhost:${PORT}      ║`);
  console.log(`║  Mode    : ${process.env.NODE_ENV || 'development'}               ║`);
  console.log('╠══════════════════════════════════════╣');
  console.log('║  API Endpoints:                      ║');
  console.log('║  POST /api/auth/send-otp             ║');
  console.log('║  POST /api/auth/signup               ║');
  console.log('║  POST /api/auth/login                ║');
  console.log('║  GET  /api/jobs                      ║');
  console.log('║  POST /api/alerts/subscribe          ║');
  console.log('╚══════════════════════════════════════╝');
  console.log('');

  // Start cron scheduler
  try {
    const { startScheduler } = require('./cron/scheduler');
    startScheduler();
  } catch (e) {
    console.warn('⚠️  Scheduler not started:', e.message);
  }
});

module.exports = app;
