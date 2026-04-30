const express = require('express');
const { Pool } = require('pg');
const redis = require('redis');
const cors = require('cors');
const { nanoid } = require('nanoid');
const { exec } = require('child_process');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// PostgreSQL connection
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'linkpulse',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

// Redis connection
const redisClient = redis.createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}`,
});
redisClient.connect().catch(console.error);

// Initialize DB table
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS links (
      id SERIAL PRIMARY KEY,
      code VARCHAR(10) UNIQUE NOT NULL,
      original_url TEXT NOT NULL,
      click_count INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
  console.log('Database initialized');
}
initDB().catch(console.error);

// ── Health check ──────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'linkpulse-backend' }));

// ── POST /api/shorten ─────────────────────────────────────────
app.post('/api/shorten', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });
  try {
    const code = nanoid(6);
    const result = await pool.query(
      'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *',
      [code, url]
    );
    const link = result.rows[0];
    await redisClient.set(`clicks:${code}`, '0');
    res.json({
      code: link.code,
      originalUrl: link.original_url,
      shortUrl: `${process.env.BASE_URL || 'http://localhost:3001'}/${link.code}`,
      createdAt: link.created_at,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to shorten URL' });
  }
});

// ── GET /:code — redirect ─────────────────────────────────────
app.get('/:code', async (req, res) => {
  const { code } = req.params;
  if (code.startsWith('api')) return res.status(404).json({ error: 'Not found' });
  try {
    const result = await pool.query('SELECT * FROM links WHERE code = $1', [code]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Link not found' });
    const link = result.rows[0];
    await pool.query('UPDATE links SET click_count = click_count + 1 WHERE code = $1', [code]);
    await redisClient.incr(`clicks:${code}`);
    res.redirect(302, link.original_url);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Redirect failed' });
  }
});

// ── GET /api/analytics ───────────────────────────────────────
app.get('/api/analytics', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT code, original_url, click_count, created_at FROM links ORDER BY created_at DESC LIMIT 20'
    );
    const links = await Promise.all(
      result.rows.map(async (row) => {
        const liveCount = await redisClient.get(`clicks:${row.code}`);
        return {
          code: row.code,
          originalUrl: row.original_url,
          clickCount: liveCount !== null ? parseInt(liveCount) : row.click_count,
          shortUrl: `${process.env.BASE_URL || 'http://localhost:3001'}/${row.code}`,
          createdAt: row.created_at,
        };
      })
    );
    res.json({ links, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// ── POST /api/deploy — ONE CLICK DEPLOY TO AWS ───────────────
app.post('/api/deploy', async (req, res) => {
  console.log('🚀 ONE CLICK DEPLOY triggered from frontend!');

  // Send immediate response
  res.json({
    status: 'started',
    message: 'Deployment pipeline started! Check VS Code terminal for live progress.',
    timestamp: new Date().toISOString()
  });

  // Run deploy script in background
  const scriptPath = path.join(__dirname, '../../deploy.ps1');
  const command = process.platform === 'win32'
    ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}"`
    : `bash "${scriptPath}"`;

  console.log('Running deploy script:', command);

  exec(command, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Deploy failed:', error.message);
    } else {
      console.log('✅ Deploy complete!');
      console.log(stdout);
    }
  });
});

// ── GET /api/deploy/status ────────────────────────────────────
app.get('/api/deploy/status', async (req, res) => {
  try {
    const { execSync } = require('child_process');
    const pods = execSync('kubectl get pods --no-headers 2>/dev/null || echo "Not deployed"').toString();
    res.json({
      status: pods.includes('Running') ? 'running' : 'not-deployed',
      pods: pods,
      timestamp: new Date().toISOString()
    });
  } catch {
    res.json({ status: 'not-deployed', message: 'kubectl not connected yet' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`LinkPulse backend running on port ${PORT}`));