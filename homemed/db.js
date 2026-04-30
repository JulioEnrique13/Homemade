const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// DATA_DIR points at a persistent disk in production (e.g. /var/data on Render).
// Locally it falls back to ./data.
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, 'homemed.db'));
db.pragma('journal_mode = WAL');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS meds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_name TEXT NOT NULL,
      generic_name TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      date_bought TEXT NOT NULL,
      age_category TEXT NOT NULL CHECK(age_category IN ('Adult','Child')),
      amount_left INTEGER,
      comments TEXT,
      store TEXT,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','history')),
      history_reason TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      history_at TEXT
    );
  `);

  // Seed default Admin/Admin if no users exist.
  const count = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (count === 0) {
    const hash = bcrypt.hashSync('Admin', 10);
    db
      .prepare('INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)')
      .run('Admin', hash, new Date().toISOString());
    console.log('[db] Seeded default Admin / Admin user. Change the password after first login.');
  }
}

module.exports = { db, initDb };
