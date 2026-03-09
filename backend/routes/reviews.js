const express = require('express');
const { getDb, saveDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/:psyId', authMiddleware, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Note entre 1 et 5 requise' });
    }

    const db = await getDb();
    const psyId = Number(req.params.psyId);

    db.run(
      'INSERT INTO reviews (psychologist_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [psyId, req.user.id, rating, comment || '']
    );

    // Update psychologist rating
    const stats = db.exec(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE psychologist_id = ?',
      [psyId]
    );
    if (stats.length > 0 && stats[0].values.length > 0) {
      const avgRating = Math.round(stats[0].values[0][0] * 10) / 10;
      const count = stats[0].values[0][1];
      db.run('UPDATE psychologists SET rating = ?, review_count = ? WHERE id = ?', [avgRating, count, psyId]);
    }

    saveDb();
    res.status(201).json({ message: 'Avis ajouté avec succès' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
