const express = require('express');
const { Pool } = require('pg');
const redis = require('redis');
const cors = require('cors');
const { nanoid } = require('nanoid');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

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

// Initialize DB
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

// Deploy state
let deployProcess = null;
let deployLogs = [];
let deployStatus = 'idle'; // idle, running, success, failed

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

// ── POST /api/deploy — ONE CLICK DEPLOY ──────────────────────
app.post('/api/deploy', async (req, res) => {
  if (deployStatus === 'running') {
    return res.json({ status: 'already_running', message: 'Deployment already in progress!' });
  }

  console.log('🚀 ONE CLICK DEPLOY triggered from frontend!');
  deployLogs = [];
  deployStatus = 'running';

  const scriptPath = path.join(__dirname, '../../deploy.ps1');
  
  const addLog = (msg, type = 'info') => {
    const entry = { msg, type, time: new Date().toLocaleTimeString() };
    deployLogs.push(entry);
    console.log(`[DEPLOY] ${msg}`);
  };

  addLog('🚀 One-click deployment started!', 'success');
  addLog('⏳ Step 1: Running Terraform — creating AWS infrastructure...', 'info');
  addLog('⏳ Step 2: Building Docker images...', 'info');
  addLog('⏳ Step 3: Pushing images to AWS ECR...', 'info');
  addLog('⏳ Step 4: Deploying to Kubernetes on EKS...', 'info');

  res.json({ 
    status: 'started',
    message: 'Deployment started! Poll /api/deploy/status for live updates.',
    timestamp: new Date().toISOString()
  });

  // Run deploy script
  const command = 'powershell';
  const args = ['-ExecutionPolicy', 'Bypass', '-File', scriptPath];
  
  console.log('Running deploy script:', scriptPath);
  
  deployProcess = spawn(command, args, { 
    cwd: path.join(__dirname, '../..'),
    shell: true 
  });

  deployProcess.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(l => l.trim());
    lines.forEach(line => addLog(line.trim(), 'info'));
  });

  deployProcess.stderr.on('data', (data) => {
    const lines = data.toString().split('\n').filter(l => l.trim());
    lines.forEach(line => addLog(`⚠️ ${line.trim()}`, 'warn'));
  });

  deployProcess.on('close', (code) => {
    if (code === 0) {
      deployStatus = 'success';
      addLog('✅ Deployment completed successfully!', 'success');
      addLog('🌐 Your app is live on AWS EKS!', 'success');
    } else {
      deployStatus = 'failed';
      addLog(`❌ Deployment failed with exit code ${code}`, 'error');
      addLog('Check VS Code terminal for details', 'error');
    }
    deployProcess = null;
  });

  deployProcess.on('error', (err) => {
    deployStatus = 'failed';
    addLog(`❌ Failed to start deploy: ${err.message}`, 'error');
    deployProcess = null;
  });
});

// ── GET /api/deploy/status — Live polling ────────────────────
app.get('/api/deploy/status', (req, res) => {
  res.json({
    status: deployStatus,
    logs: deployLogs,
    timestamp: new Date().toISOString()
  });
});

// ── POST /api/deploy/stop ─────────────────────────────────────
app.post('/api/deploy/stop', (req, res) => {
  if (deployProcess) {
    deployProcess.kill();
    deployStatus = 'idle';
    deployLogs = [];
    res.json({ status: 'stopped' });
  } else {
    deployStatus = 'idle';
    res.json({ status: 'no_process' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`LinkPulse backend running on port ${PORT}`));