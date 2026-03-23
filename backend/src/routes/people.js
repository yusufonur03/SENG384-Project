const express = require('express');
const router = express.Router();
const pool = require('../db');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET /api/people
router.get('/people', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM people ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

// GET /api/people/:id
router.get('/people/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM people WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

// POST /api/people
router.post('/people', async (req, res) => {
  const { full_name, email } = req.body;

  if (!full_name || !full_name.trim()) {
    return res.status(400).json({ error: 'FULL_NAME_REQUIRED' });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'EMAIL_REQUIRED' });
  }
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'INVALID_EMAIL_FORMAT' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO people (full_name, email) VALUES ($1, $2) RETURNING *',
      [full_name.trim(), email.trim().toLowerCase()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'EMAIL_ALREADY_EXISTS' });
    }
    res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

// PUT /api/people/:id
router.put('/people/:id', async (req, res) => {
  const { full_name, email } = req.body;

  if (!full_name || !full_name.trim()) {
    return res.status(400).json({ error: 'FULL_NAME_REQUIRED' });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ error: 'EMAIL_REQUIRED' });
  }
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'INVALID_EMAIL_FORMAT' });
  }

  try {
    const result = await pool.query(
      'UPDATE people SET full_name = $1, email = $2 WHERE id = $3 RETURNING *',
      [full_name.trim(), email.trim().toLowerCase(), req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'EMAIL_ALREADY_EXISTS' });
    }
    res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

// DELETE /api/people/:id
router.delete('/people/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM people WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND' });
    }
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR' });
  }
});

module.exports = router;
