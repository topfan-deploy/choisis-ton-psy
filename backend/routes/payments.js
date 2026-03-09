const express = require('express');
const { getDb, saveDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const DOCTOR_SHARE = 0.70;
const PLATFORM_SHARE = 0.30;

function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => obj[col] = row[i]);
    return obj;
  });
}

// Initiate payment for an appointment
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { appointment_id, payment_method, payment_provider, phone_number } = req.body;

    if (!appointment_id || !payment_method) {
      return res.status(400).json({ error: 'Rendez-vous et méthode de paiement requis' });
    }

    if (payment_method === 'mobile_money' && (!payment_provider || !phone_number)) {
      return res.status(400).json({ error: 'Opérateur et numéro de téléphone requis pour Mobile Money' });
    }

    const db = await getDb();

    // Get appointment with psychologist price
    const aptResult = db.exec(
      `SELECT a.*, p.price, p.name as psychologist_name
       FROM appointments a
       JOIN psychologists p ON a.psychologist_id = p.id
       WHERE a.id = ? AND a.user_id = ?`,
      [appointment_id, req.user.id]
    );
    const appointments = rowsToObjects(aptResult);

    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Rendez-vous non trouvé' });
    }

    const apt = appointments[0];

    if (apt.payment_status === 'paid') {
      return res.status(400).json({ error: 'Ce rendez-vous est déjà payé' });
    }

    const amount = apt.price;
    const doctorShare = Math.round(amount * DOCTOR_SHARE);
    const platformShare = amount - doctorShare;

    // Generate transaction ID
    const transactionId = 'TXN-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();

    // Create payment record
    db.run(
      `INSERT INTO payments (appointment_id, user_id, psychologist_id, amount, doctor_share, platform_share, payment_method, payment_provider, phone_number, transaction_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [appointment_id, req.user.id, apt.psychologist_id, amount, doctorShare, platformShare,
       payment_method, payment_provider || null, phone_number || null, transactionId, 'pending']
    );
    saveDb();

    // In production, here you would call the actual payment API
    // (Orange Money, Wave, MTN, Stripe, etc.)
    // For now, we simulate a successful payment after creation

    res.status(201).json({
      message: 'Paiement initié',
      transaction_id: transactionId,
      amount,
      doctor_share: doctorShare,
      platform_share: platformShare,
      payment_method,
      payment_provider
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Confirm payment (simulates callback from payment provider)
router.patch('/:transactionId/confirm', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const { transactionId } = req.params;

    const payResult = db.exec('SELECT * FROM payments WHERE transaction_id = ?', [transactionId]);
    const payments = rowsToObjects(payResult);

    if (payments.length === 0) {
      return res.status(404).json({ error: 'Paiement non trouvé' });
    }

    const payment = payments[0];

    if (payment.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    // Update payment status
    db.run('UPDATE payments SET status = ? WHERE transaction_id = ?', ['completed', transactionId]);

    // Update appointment payment status
    db.run('UPDATE appointments SET payment_status = ?, status = ? WHERE id = ?',
      ['paid', 'confirmed', payment.appointment_id]);

    saveDb();

    res.json({ message: 'Paiement confirmé', status: 'completed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get user's payment history
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec(
      `SELECT pay.*, p.name as psychologist_name, a.date, a.time
       FROM payments pay
       JOIN psychologists p ON pay.psychologist_id = p.id
       JOIN appointments a ON pay.appointment_id = a.id
       WHERE pay.user_id = ?
       ORDER BY pay.created_at DESC`,
      [req.user.id]
    );
    res.json(rowsToObjects(result));
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get payment details for an appointment
router.get('/appointment/:appointmentId', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec(
      `SELECT pay.*, p.name as psychologist_name
       FROM payments pay
       JOIN psychologists p ON pay.psychologist_id = p.id
       WHERE pay.appointment_id = ? AND pay.user_id = ?`,
      [Number(req.params.appointmentId), req.user.id]
    );
    const payments = rowsToObjects(result);
    res.json(payments.length > 0 ? payments[0] : null);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
