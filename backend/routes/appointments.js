const express = require('express');
const { getDb, saveDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => obj[col] = row[i]);
    return obj;
  });
}

// Create appointment
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { psychologist_id, date, time, notes } = req.body;
    if (!psychologist_id || !date || !time) {
      return res.status(400).json({ error: 'Psychologue, date et heure requis' });
    }

    const db = await getDb();
    db.run(
      'INSERT INTO appointments (psychologist_id, user_id, date, time, notes) VALUES (?, ?, ?, ?, ?)',
      [psychologist_id, req.user.id, date, time, notes || '']
    );
    saveDb();

    const result = db.exec('SELECT MAX(id) as id FROM appointments WHERE user_id = ? AND psychologist_id = ?',
      [req.user.id, psychologist_id]);
    const appointmentId = result[0].values[0][0];

    res.status(201).json({ message: 'Rendez-vous créé avec succès', appointment_id: appointmentId });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get user's appointments
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec(
      `SELECT a.*, p.name as psychologist_name, p.specialty, p.address, p.phone, p.price
       FROM appointments a
       JOIN psychologists p ON a.psychologist_id = p.id
       WHERE a.user_id = ?
       ORDER BY a.date DESC, a.time DESC`,
      [req.user.id]
    );
    res.json(rowsToObjects(result));
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Cancel appointment
router.patch('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    db.run('UPDATE appointments SET status = ? WHERE id = ? AND user_id = ?',
      ['cancelled', Number(req.params.id), req.user.id]);
    saveDb();
    res.json({ message: 'Rendez-vous annulé' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
