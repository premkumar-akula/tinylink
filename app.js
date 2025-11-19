const express = require('express');
const path = require('path');
const linksRouter = require('./routes/links');
const healthRouter = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/links', linksRouter);
app.use('/healthz', healthRouter);

// Frontend routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/code/:code', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'stats.html'));
});

// Redirect route
app.get('/:code', async (req, res) => {
  const { code } = req.params;
  const pool = require('./database/db');
  
  try {
    const result = await pool.query(
      'SELECT original_url FROM links WHERE short_code = $1',
      [code]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).send('Link not found');
    }
    
    // Update click count and last clicked
    await pool.query(
      'UPDATE links SET click_count = click_count + 1, last_clicked = CURRENT_TIMESTAMP WHERE short_code = $1',
      [code]
    );
    
    res.redirect(302, result.rows[0].original_url);
  } catch (error) {
    res.status(500).send('Server error');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});