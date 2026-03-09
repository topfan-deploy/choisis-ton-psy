const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb, saveDb } = require('../database');
const { JWT_SECRET, authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role, phone, city, specialty, price, description } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    // Input validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || email.length > 254) {
      return res.status(400).json({ error: 'Email invalide' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Le mot de passe doit contenir entre 6 et 128 caractères' });
    }
    if (name.length > 100) {
      return res.status(400).json({ error: 'Le nom est trop long' });
    }

    const userRole = role === 'psychologist' ? 'psychologist' : 'patient';

    if (userRole === 'psychologist' && (!specialty || !city || !phone)) {
      return res.status(400).json({ error: 'Spécialité, ville et téléphone requis pour les psychologues' });
    }

    const db = await getDb();
    const existing = db.exec('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }

    const hash = bcrypt.hashSync(password, 10);
    db.run('INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)', [email, hash, name, userRole]);
    saveDb();

    const result = db.exec('SELECT MAX(id) as id FROM users WHERE email = ?', [email]);
    const userId = result[0].values[0][0];

    // If psychologist, create psychologist profile
    if (userRole === 'psychologist') {
      db.run(
        `INSERT INTO psychologists (user_id, name, specialty, description, city, phone, email, price, languages)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, name, specialty, description || '', city, phone, email, price || 15000, 'Français']
      );
      saveDb();
    }

    const token = jwt.sign({ id: userId, email, name, role: userRole }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: userId, email, name, role: userRole } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const db = await getDb();
    const result = db.exec('SELECT * FROM users WHERE email = ?', [email]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const columns = result[0].columns;
    const row = result[0].values[0];
    const user = {};
    columns.forEach((col, i) => user[col] = row[i]);

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec('SELECT id, email, name, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    const columns = result[0].columns;
    const row = result[0].values[0];
    const user = {};
    columns.forEach((col, i) => user[col] = row[i]);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
