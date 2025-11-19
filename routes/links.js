const express = require('express');
const pool = require('../database/db');
const router = express.Router();

// POST /api/links - Create new short link
router.post('/', async (req, res) => {
  const { original_url, custom_code } = req.body;
  
  console.log('Received request:', { original_url, custom_code });
  
  // Check if URL is provided
  if (!original_url) {
    return res.status(400).json({ error: 'URL is required' });
  }
  
  // URL validation
  try {
    new URL(original_url);
  } catch (error) {
    console.log('URL validation failed:', error.message);
    return res.status(400).json({ error: 'Invalid URL' });
  }
  
  // Generate short code or use custom
  let short_code = custom_code;
  if (!short_code || short_code.trim() === '') {
    short_code = Math.random().toString(36).substring(2, 8);
  }
  
  // Validate short code format
  if (!/^[A-Za-z0-9]{1,10}$/.test(short_code)) {
    return res.status(400).json({ error: 'Short code can only contain letters and numbers (1-10 characters)' });
  }
  
  try {
    console.log('Attempting to insert into database...');
    const result = await pool.query(
      'INSERT INTO links (short_code, original_url) VALUES ($1, $2) RETURNING *',
      [short_code, original_url]
    );
    
    console.log('Insert successful:', result.rows[0]);
    
    res.status(201).json({
      short_code: result.rows[0].short_code,
      original_url: result.rows[0].original_url,
      short_url: `${process.env.BASE_URL || 'http://localhost:3000'}/${result.rows[0].short_code}`
    });
  } catch (error) {
    console.error('Database error details:', error);
    if (error.code === '23505') { // Unique violation
      return res.status(409).json({ error: 'Short code already exists' });
    }
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// GET /api/links - Get all links
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM links ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// GET /api/links/:code - Get stats for specific code
router.get('/:code', async (req, res) => {
  const { code } = req.params;
  
  try {
    const result = await pool.query(
      'SELECT * FROM links WHERE short_code = $1',
      [code]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching link stats:', error);
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

// DELETE /api/links/:code - Delete a link
router.delete('/:code', async (req, res) => {
  const { code } = req.params;
  
  try {
    const result = await pool.query(
      'DELETE FROM links WHERE short_code = $1 RETURNING *',
      [code]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }
    
    res.json({ message: 'Link deleted successfully' });
  } catch (error) {
    console.error('Error deleting link:', error);
    res.status(500).json({ error: 'Database error: ' + error.message });
  }
});

module.exports = router;