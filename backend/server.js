const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb } = require('./database');

const authRoutes = require('./routes/auth');
const psychologistRoutes = require('./routes/psychologists');
const reviewRoutes = require('./routes/reviews');
const appointmentRoutes = require('./routes/appointments');
const paymentRoutes = require('./routes/payments');
const messageRoutes = require('./routes/messages');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve frontend in production
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/psychologists', psychologistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/dashboard', dashboardRoutes);

// SPA fallback
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
  }
});

async function start() {
  await getDb();
  console.log('Base de données initialisée');
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
  });
}

start().catch(console.error);
