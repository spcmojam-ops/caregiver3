
/**
 * FAMILY CAREGIVERS' LOG - PRODUCTION SERVER v1.1
 * Backend implementation with HIPAA Security Layer.
 */

import express from 'express';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const SYNC_KEY = process.env.SYNC_KEY || "WOS-SECURE-KEY-2025"; // Must match frontend syncApiKey

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// HIPAA Middleware: Authentication check
const authMiddleware = (req, res, next) => {
  const clientKey = req.headers['x-sync-key'];
  if (!clientKey || clientKey !== SYNC_KEY) {
    console.warn(`[SECURITY] Unauthenticated sync attempt from IP: ${req.ip}`);
    return res.status(401).json({ error: "Access Denied: Invalid Security Token" });
  }
  next();
};

// Database Initialization
let db;
(async () => {
  db = await open({
    filename: './ward_database.sqlite',
    driver: sqlite3.Database
  });

  // Create Tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS system_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT,
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      operator TEXT,
      action TEXT,
      details TEXT
    );
  `);
  
  console.log('FCL Clinical Server initialized with HIPAA Middleware.');
})();

/**
 * GET /sync
 * Pulls the current global state (Authenticated)
 */
app.get('/sync', authMiddleware, async (req, res) => {
  try {
    const row = await db.get('SELECT data FROM system_state WHERE id = 1');
    res.json(JSON.parse(row?.data || '{}'));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /sync
 * Pushes local state to server (Authenticated)
 */
app.post('/sync', authMiddleware, async (req, res) => {
  const { data, operator } = req.body;
  
  try {
    await db.run(
      'INSERT INTO system_state (id, data, last_updated) VALUES (1, ?, CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET data=excluded.data, last_updated=excluded.last_updated',
      JSON.stringify(data)
    );

    await db.run(
      'INSERT INTO audit_logs (operator, action, details) VALUES (?, ?, ?)',
      [operator || 'Unknown', 'SYNC_PUSH', 'State synchronized via server node']
    );

    res.json({ status: 'success', message: 'Database updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`FCL Secure Node running on http://localhost:${PORT}`);
});
