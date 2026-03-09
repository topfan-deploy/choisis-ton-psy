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

// Get all conversations for current user
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec(
      `SELECT c.*,
              p.name as psychologist_name, p.specialty, p.photo,
              u.name as patient_name
       FROM conversations c
       JOIN psychologists p ON c.psychologist_id = p.id
       JOIN users u ON c.user_id = u.id
       WHERE c.user_id = ? OR p.user_id = ?
       ORDER BY c.last_message_at DESC`,
      [req.user.id, req.user.id]
    );
    res.json(rowsToObjects(result));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Check if user has paid for a consultation with a psychologist
function hasPaidConsultation(db, userId, psychologistId) {
  const result = db.exec(
    `SELECT p.id FROM payments p
     WHERE p.user_id = ? AND p.psychologist_id = ? AND p.status = 'completed'
     LIMIT 1`,
    [userId, Number(psychologistId)]
  );
  return rowsToObjects(result).length > 0;
}

// Check payment status for a psychologist (public endpoint for frontend)
router.get('/check-access/:psychologistId', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const hasPaid = hasPaidConsultation(db, req.user.id, req.params.psychologistId);
    res.json({ has_access: hasPaid });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get or create conversation with a psychologist (requires payment)
router.post('/conversations', authMiddleware, async (req, res) => {
  try {
    const { psychologist_id } = req.body;
    if (!psychologist_id) {
      return res.status(400).json({ error: 'ID du psychologue requis' });
    }

    const db = await getDb();

    // Check if user is the psychologist themselves (allow access)
    const psyCheck = db.exec('SELECT user_id FROM psychologists WHERE id = ?', [Number(psychologist_id)]);
    const psyRows = rowsToObjects(psyCheck);
    const isPsyOwner = psyRows.length > 0 && psyRows[0].user_id === req.user.id;

    // Check if user has paid for a consultation with this psychologist
    if (!isPsyOwner && !hasPaidConsultation(db, req.user.id, Number(psychologist_id))) {
      return res.status(403).json({
        error: 'Vous devez payer une consultation avant de pouvoir discuter avec ce psychologue.',
        requires_payment: true
      });
    }

    // Check if conversation already exists
    const existing = db.exec(
      'SELECT * FROM conversations WHERE user_id = ? AND psychologist_id = ?',
      [req.user.id, Number(psychologist_id)]
    );
    const convs = rowsToObjects(existing);

    if (convs.length > 0) {
      return res.json(convs[0]);
    }

    // Create new conversation
    db.run(
      'INSERT INTO conversations (user_id, psychologist_id) VALUES (?, ?)',
      [req.user.id, Number(psychologist_id)]
    );
    saveDb();

    const newConv = db.exec(
      `SELECT c.*, p.name as psychologist_name, p.specialty, u.name as patient_name
       FROM conversations c
       JOIN psychologists p ON c.psychologist_id = p.id
       JOIN users u ON c.user_id = u.id
       WHERE c.user_id = ? AND c.psychologist_id = ?`,
      [req.user.id, Number(psychologist_id)]
    );

    res.status(201).json(rowsToObjects(newConv)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get messages for a conversation
router.get('/conversations/:id/messages', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const convId = Number(req.params.id);

    // Verify user is part of this conversation
    const convResult = db.exec(
      `SELECT c.*, p.user_id as psy_user_id
       FROM conversations c
       JOIN psychologists p ON c.psychologist_id = p.id
       WHERE c.id = ?`,
      [convId]
    );
    const conv = rowsToObjects(convResult);

    if (conv.length === 0) {
      return res.status(404).json({ error: 'Conversation non trouvée' });
    }

    if (conv[0].user_id !== req.user.id && conv[0].psy_user_id !== req.user.id) {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    const result = db.exec(
      `SELECT m.*, u.name as sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.appointment_id = ? OR
             (m.sender_id IN (?, ?) AND m.receiver_id IN (?, ?))
       ORDER BY m.created_at ASC`,
      [convId, conv[0].user_id, conv[0].psy_user_id || 0,
       conv[0].user_id, conv[0].psy_user_id || 0]
    );

    // Mark messages as read
    db.run(
      'UPDATE messages SET read = 1 WHERE receiver_id = ? AND read = 0',
      [req.user.id]
    );
    saveDb();

    res.json(rowsToObjects(result));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Send a message
router.post('/conversations/:id/messages', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message requis' });
    }

    const db = await getDb();
    const convId = Number(req.params.id);

    // Get conversation details
    const convResult = db.exec(
      `SELECT c.*, p.user_id as psy_user_id
       FROM conversations c
       JOIN psychologists p ON c.psychologist_id = p.id
       WHERE c.id = ?`,
      [convId]
    );
    const conv = rowsToObjects(convResult);

    if (conv.length === 0) {
      return res.status(404).json({ error: 'Conversation non trouvée' });
    }

    const conversation = conv[0];

    // Determine receiver
    let receiverId;
    if (req.user.id === conversation.user_id) {
      receiverId = conversation.psy_user_id || conversation.user_id;
    } else {
      receiverId = conversation.user_id;
    }

    db.run(
      'INSERT INTO messages (sender_id, receiver_id, appointment_id, content) VALUES (?, ?, ?, ?)',
      [req.user.id, receiverId, convId, content.trim()]
    );

    // Update conversation last message
    db.run(
      'UPDATE conversations SET last_message = ?, last_message_at = CURRENT_TIMESTAMP WHERE id = ?',
      [content.trim().slice(0, 100), convId]
    );

    saveDb();

    res.status(201).json({ message: 'Message envoyé' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get unread message count
router.get('/unread', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec(
      'SELECT COUNT(*) as count FROM messages WHERE receiver_id = ? AND read = 0',
      [req.user.id]
    );
    const rows = rowsToObjects(result);
    res.json({ count: rows.length > 0 ? rows[0].count : 0 });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
