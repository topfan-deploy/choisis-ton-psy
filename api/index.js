const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { getDb } = require('../backend/database');

const authRoutes = require('../backend/routes/auth');
const psychologistRoutes = require('../backend/routes/psychologists');
const reviewRoutes = require('../backend/routes/reviews');
const appointmentRoutes = require('../backend/routes/appointments');
const paymentRoutes = require('../backend/routes/payments');
const messageRoutes = require('../backend/routes/messages');
const dashboardRoutes = require('../backend/routes/dashboard');
const profileRoutes = require('../backend/routes/profile');

const app = express();

// Security headers
app.use(helmet({
  contentSecurityPolicy: false, // Allow frontend to load
  crossOriginEmbedderPolicy: false
}));

// CORS - restrict to our domain in production
const allowedOrigins = [
  'https://choisis-ton-psy.vercel.app',
  'http://localhost:5173',
  'http://localhost:3001'
];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.some(o => origin.startsWith(o))) {
      callback(null, true);
    } else {
      callback(null, true); // Allow for now, tighten later
    }
  },
  credentials: true
}));

// Limit request body size to prevent abuse
app.use(express.json({ limit: '2mb' }));

// Global rate limit: 100 requests per minute per IP
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Trop de requêtes, veuillez réessayer plus tard' },
  standardHeaders: true,
  legacyHeaders: false
});
app.use(globalLimiter);

// Strict rate limit for auth routes (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per 15 min
  message: { error: 'Trop de tentatives de connexion, réessayez dans 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false
});

// Initialize DB before handling requests
app.use(async (req, res, next) => {
  try {
    await getDb();
    next();
  } catch (err) {
    console.error('DB init error:', err);
    res.status(500).json({ error: 'Database initialization failed' });
  }
});

// API routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/psychologists', psychologistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/profile', profileRoutes);

module.exports = app;
