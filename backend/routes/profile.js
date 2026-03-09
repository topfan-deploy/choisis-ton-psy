const express = require('express');
const { getDb, saveDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const MAX_BASE64_LENGTH = 680000; // ~500KB in base64

function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => obj[col] = row[i]);
    return obj;
  });
}

// Get psychologist's profile ID from user ID (or by email fallback)
async function getPsyId(userId, userEmail) {
  const db = await getDb();
  // First try by user_id
  let result = db.exec('SELECT id FROM psychologists WHERE user_id = ?', [userId]);
  let rows = rowsToObjects(result);
  if (rows.length > 0) return rows[0].id;

  // Fallback: match by email and link the account
  if (userEmail) {
    result = db.exec('SELECT id FROM psychologists WHERE email = ?', [userEmail]);
    rows = rowsToObjects(result);
    if (rows.length > 0) {
      // Link this psychologist to the user account
      db.run('UPDATE psychologists SET user_id = ? WHERE id = ?', [userId, rows[0].id]);
      saveDb();
      return rows[0].id;
    }
  }

  return null;
}

// Upload profile photo
router.post('/photo', authMiddleware, async (req, res) => {
  try {
    const { photo } = req.body;

    if (!photo) {
      return res.status(400).json({ error: 'Photo requise' });
    }

    if (typeof photo !== 'string') {
      return res.status(400).json({ error: 'Format de photo invalide' });
    }

    if (photo.length > MAX_BASE64_LENGTH) {
      return res.status(400).json({ error: 'Photo trop volumineuse (max 500 Ko)' });
    }

    const db = await getDb();
    const psyId = await getPsyId(req.user.id, req.user.email);

    if (!psyId) {
      return res.status(403).json({ error: 'Accès réservé aux psychologues' });
    }

    db.run('UPDATE psychologists SET photo_url = ? WHERE id = ?', [photo, psyId]);
    saveDb();

    res.json({ message: 'Photo de profil mise à jour' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Upload diploma document
router.post('/diploma', authMiddleware, async (req, res) => {
  try {
    const { diploma } = req.body;

    if (!diploma) {
      return res.status(400).json({ error: 'Document requis' });
    }

    if (typeof diploma !== 'string') {
      return res.status(400).json({ error: 'Format de document invalide' });
    }

    if (diploma.length > MAX_BASE64_LENGTH) {
      return res.status(400).json({ error: 'Document trop volumineux (max 500 Ko)' });
    }

    const db = await getDb();
    const psyId = await getPsyId(req.user.id, req.user.email);

    if (!psyId) {
      return res.status(403).json({ error: 'Accès réservé aux psychologues' });
    }

    db.run('UPDATE psychologists SET diploma_url = ?, verified = 1 WHERE id = ?', [diploma, psyId]);
    saveDb();

    res.json({ message: 'Document envoyé, vérification en cours' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get current psychologist's profile info
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const psyId = await getPsyId(req.user.id, req.user.email);

    if (!psyId) {
      return res.status(403).json({ error: 'Accès réservé aux psychologues' });
    }

    const result = db.exec(
      'SELECT photo_url, diploma_url, verified FROM psychologists WHERE id = ?',
      [psyId]
    );
    const rows = rowsToObjects(result);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Profil non trouvé' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
