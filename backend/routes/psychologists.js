const express = require('express');
const { getDb } = require('../database');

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

// List all psychologists with search/filter
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const { search, city, specialty, minPrice, maxPrice, sort } = req.query;

    let query = 'SELECT * FROM psychologists WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR description LIKE ? OR approach LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }
    if (city) {
      query += ' AND city LIKE ?';
      params.push(`%${city}%`);
    }
    if (specialty) {
      query += ' AND specialty LIKE ?';
      params.push(`%${specialty}%`);
    }
    if (minPrice) {
      query += ' AND price >= ?';
      params.push(Number(minPrice));
    }
    if (maxPrice) {
      query += ' AND price <= ?';
      params.push(Number(maxPrice));
    }

    if (sort === 'price_asc') query += ' ORDER BY price ASC';
    else if (sort === 'price_desc') query += ' ORDER BY price DESC';
    else if (sort === 'rating') query += ' ORDER BY rating DESC';
    else query += ' ORDER BY rating DESC';

    const result = db.exec(query, params);
    res.json(rowsToObjects(result));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get distinct cities for filter
router.get('/cities', async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec('SELECT DISTINCT city FROM psychologists ORDER BY city');
    const cities = result.length > 0 ? result[0].values.map(r => r[0]) : [];
    res.json(cities);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get distinct specialties for filter
router.get('/specialties', async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec('SELECT DISTINCT specialty FROM psychologists ORDER BY specialty');
    const specialties = result.length > 0 ? result[0].values.map(r => r[0]) : [];
    res.json(specialties);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Get single psychologist
router.get('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const result = db.exec('SELECT * FROM psychologists WHERE id = ?', [Number(req.params.id)]);
    const rows = rowsToObjects(result);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Psychologue non trouvé' });
    }

    // Get reviews
    const reviews = db.exec(
      `SELECT r.*, u.name as user_name FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.psychologist_id = ? ORDER BY r.created_at DESC`,
      [Number(req.params.id)]
    );

    const psy = rows[0];
    psy.reviews = rowsToObjects(reviews);
    res.json(psy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
