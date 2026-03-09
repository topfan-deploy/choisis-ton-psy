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

// Get dashboard overview (wallet, stats, recent activity)
router.get('/overview', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const psyId = await getPsyId(req.user.id, req.user.email);

    if (!psyId) {
      return res.status(403).json({ error: 'Accès réservé aux psychologues' });
    }

    // Total earnings (completed payments)
    const earningsResult = db.exec(
      `SELECT COALESCE(SUM(doctor_share), 0) as total_earnings,
              COUNT(*) as total_consultations
       FROM payments
       WHERE psychologist_id = ? AND status = 'completed'`,
      [psyId]
    );
    const earnings = rowsToObjects(earningsResult);
    const totalEarnings = earnings.length > 0 ? earnings[0].total_earnings : 0;
    const totalConsultations = earnings.length > 0 ? earnings[0].total_consultations : 0;

    // Total withdrawn
    const withdrawnResult = db.exec(
      `SELECT COALESCE(SUM(amount), 0) as total_withdrawn
       FROM withdrawals
       WHERE psychologist_id = ? AND status IN ('completed', 'pending')`,
      [psyId]
    );
    const withdrawn = rowsToObjects(withdrawnResult);
    const totalWithdrawn = withdrawn.length > 0 ? withdrawn[0].total_withdrawn : 0;

    // Available balance
    const availableBalance = totalEarnings - totalWithdrawn;

    // Pending withdrawals
    const pendingResult = db.exec(
      `SELECT COALESCE(SUM(amount), 0) as pending_amount
       FROM withdrawals
       WHERE psychologist_id = ? AND status = 'pending'`,
      [psyId]
    );
    const pending = rowsToObjects(pendingResult);
    const pendingAmount = pending.length > 0 ? pending[0].pending_amount : 0;

    // Today's patients
    const today = new Date().toISOString().split('T')[0];
    const todayResult = db.exec(
      `SELECT COUNT(DISTINCT a.user_id) as patient_count,
              COUNT(*) as appointment_count
       FROM appointments a
       JOIN payments p ON p.appointment_id = a.id AND p.status = 'completed'
       WHERE a.psychologist_id = ? AND a.date = ?`,
      [psyId, today]
    );
    const todayStats = rowsToObjects(todayResult);
    const todayPatients = todayStats.length > 0 ? todayStats[0].patient_count : 0;
    const todayAppointments = todayStats.length > 0 ? todayStats[0].appointment_count : 0;

    // Today's earnings
    const todayEarningsResult = db.exec(
      `SELECT COALESCE(SUM(p.doctor_share), 0) as today_earnings
       FROM payments p
       JOIN appointments a ON p.appointment_id = a.id
       WHERE p.psychologist_id = ? AND p.status = 'completed' AND a.date = ?`,
      [psyId, today]
    );
    const todayEarnings = rowsToObjects(todayEarningsResult);
    const todayEarningsAmount = todayEarnings.length > 0 ? todayEarnings[0].today_earnings : 0;

    // This month's stats
    const monthStart = today.slice(0, 7) + '-01';
    const monthResult = db.exec(
      `SELECT COUNT(DISTINCT a.user_id) as patient_count,
              COUNT(*) as appointment_count,
              COALESCE(SUM(p.doctor_share), 0) as month_earnings
       FROM appointments a
       JOIN payments p ON p.appointment_id = a.id AND p.status = 'completed'
       WHERE a.psychologist_id = ? AND a.date >= ?`,
      [psyId, monthStart]
    );
    const monthStats = rowsToObjects(monthResult);

    // Upcoming appointments
    const upcomingResult = db.exec(
      `SELECT a.*, u.name as patient_name, u.email as patient_email,
              p2.status as payment_status_detail
       FROM appointments a
       JOIN users u ON a.user_id = u.id
       LEFT JOIN payments p2 ON p2.appointment_id = a.id
       WHERE a.psychologist_id = ? AND a.status != 'cancelled'
       AND (a.date > ? OR (a.date = ? AND a.time >= ?))
       ORDER BY a.date ASC, a.time ASC
       LIMIT 10`,
      [psyId, today, today, new Date().toTimeString().slice(0, 5)]
    );

    // Recent payments
    const recentPayments = db.exec(
      `SELECT p.*, u.name as patient_name, a.date, a.time
       FROM payments p
       JOIN users u ON p.user_id = u.id
       JOIN appointments a ON p.appointment_id = a.id
       WHERE p.psychologist_id = ? AND p.status = 'completed'
       ORDER BY p.created_at DESC
       LIMIT 10`,
      [psyId]
    );

    res.json({
      wallet: {
        total_earnings: totalEarnings,
        total_withdrawn: totalWithdrawn,
        available_balance: availableBalance,
        pending_withdrawals: pendingAmount,
      },
      today: {
        patients: todayPatients,
        appointments: todayAppointments,
        earnings: todayEarningsAmount,
      },
      month: {
        patients: monthStats.length > 0 ? monthStats[0].patient_count : 0,
        appointments: monthStats.length > 0 ? monthStats[0].appointment_count : 0,
        earnings: monthStats.length > 0 ? monthStats[0].month_earnings : 0,
      },
      upcoming_appointments: rowsToObjects(upcomingResult),
      recent_payments: rowsToObjects(recentPayments),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Request withdrawal
router.post('/withdraw', authMiddleware, async (req, res) => {
  try {
    const { amount, payment_method, payment_provider, phone_number } = req.body;

    if (!amount || amount < 1000) {
      return res.status(400).json({ error: 'Montant minimum de retrait : 1 000 FCFA' });
    }

    if (!payment_method) {
      return res.status(400).json({ error: 'Méthode de paiement requise' });
    }

    if (payment_method === 'mobile_money' && (!payment_provider || !phone_number)) {
      return res.status(400).json({ error: 'Opérateur et numéro de téléphone requis' });
    }

    const db = await getDb();
    const psyId = await getPsyId(req.user.id, req.user.email);

    if (!psyId) {
      return res.status(403).json({ error: 'Accès réservé aux psychologues' });
    }

    // Calculate available balance
    const earningsResult = db.exec(
      'SELECT COALESCE(SUM(doctor_share), 0) as total FROM payments WHERE psychologist_id = ? AND status = ?',
      [psyId, 'completed']
    );
    const totalEarnings = rowsToObjects(earningsResult)[0]?.total || 0;

    const withdrawnResult = db.exec(
      "SELECT COALESCE(SUM(amount), 0) as total FROM withdrawals WHERE psychologist_id = ? AND status IN ('completed', 'pending')",
      [psyId]
    );
    const totalWithdrawn = rowsToObjects(withdrawnResult)[0]?.total || 0;

    const availableBalance = totalEarnings - totalWithdrawn;

    if (amount > availableBalance) {
      return res.status(400).json({ error: `Solde insuffisant. Disponible : ${availableBalance.toLocaleString('fr-FR')} FCFA` });
    }

    db.run(
      `INSERT INTO withdrawals (psychologist_id, user_id, amount, payment_method, payment_provider, phone_number)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [psyId, req.user.id, amount, payment_method, payment_provider || null, phone_number || null]
    );
    saveDb();

    res.status(201).json({ message: 'Demande de retrait envoyée' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get withdrawal history
router.get('/withdrawals', authMiddleware, async (req, res) => {
  try {
    const db = await getDb();
    const psyId = await getPsyId(req.user.id, req.user.email);

    if (!psyId) {
      return res.status(403).json({ error: 'Accès réservé aux psychologues' });
    }

    const result = db.exec(
      'SELECT * FROM withdrawals WHERE psychologist_id = ? ORDER BY created_at DESC',
      [psyId]
    );

    res.json(rowsToObjects(result));
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
