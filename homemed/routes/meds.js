const express = require('express');
const { db } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const REQUIRED = ['brand_name', 'generic_name', 'expiry_date', 'date_bought', 'age_category'];
const UPDATABLE = [
  'brand_name',
  'generic_name',
  'expiry_date',
  'date_bought',
  'age_category',
  'amount_left',
  'comments',
  'store',
];

const nowIso = () => new Date().toISOString();

// LIST: ?status=active|history|expiring
router.get('/', (req, res) => {
  const status = req.query.status || 'active';

  if (status === 'expiring') {
    const horizon = new Date();
    horizon.setDate(horizon.getDate() + 30);
    const horizonStr = horizon.toISOString().slice(0, 10);
    const rows = db
      .prepare(
        "SELECT * FROM meds WHERE status='active' AND date(expiry_date) <= date(?) ORDER BY expiry_date ASC"
      )
      .all(horizonStr);
    return res.json(rows);
  }
  if (status === 'history') {
    const rows = db
      .prepare("SELECT * FROM meds WHERE status='history' ORDER BY history_at DESC")
      .all();
    return res.json(rows);
  }
  const rows = db
    .prepare("SELECT * FROM meds WHERE status='active' ORDER BY expiry_date ASC")
    .all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const m = req.body || {};
  for (const f of REQUIRED) if (!m[f]) return res.status(400).json({ error: `Missing field: ${f}` });
  if (!['Adult', 'Child'].includes(m.age_category))
    return res.status(400).json({ error: 'age_category must be Adult or Child.' });

  const now = nowIso();
  const stmt = db.prepare(`
    INSERT INTO meds
      (brand_name, generic_name, expiry_date, date_bought, age_category,
       amount_left, comments, store, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
  `);
  const r = stmt.run(
    m.brand_name,
    m.generic_name,
    m.expiry_date,
    m.date_bought,
    m.age_category,
    m.amount_left ?? null,
    m.comments ?? null,
    m.store ?? null,
    now,
    now
  );
  res.json(db.prepare('SELECT * FROM meds WHERE id = ?').get(r.lastInsertRowid));
});

router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM meds WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Not found.' });

  const m = req.body || {};
  const sets = [];
  const vals = [];
  for (const k of UPDATABLE)
    if (k in m) {
      sets.push(`${k} = ?`);
      vals.push(m[k]);
    }
  if (!sets.length) return res.json(existing);

  sets.push('updated_at = ?');
  vals.push(nowIso());
  vals.push(id);
  db.prepare(`UPDATE meds SET ${sets.join(', ')} WHERE id = ?`).run(...vals);
  res.json(db.prepare('SELECT * FROM meds WHERE id = ?').get(id));
});

// Move a med to history with a reason: 'used_up' | 'disposed' | 'archived'
router.post('/:id/move-to-history', (req, res) => {
  const id = Number(req.params.id);
  const reason = req.body?.reason || 'archived';
  if (!['used_up', 'disposed', 'archived'].includes(reason))
    return res.status(400).json({ error: 'Invalid reason.' });

  const existing = db.prepare('SELECT * FROM meds WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Not found.' });

  const now = nowIso();
  db
    .prepare(
      "UPDATE meds SET status='history', history_reason=?, history_at=?, updated_at=? WHERE id=?"
    )
    .run(reason, now, now, id);
  res.json(db.prepare('SELECT * FROM meds WHERE id = ?').get(id));
});

router.post('/:id/restore', (req, res) => {
  const id = Number(req.params.id);
  db
    .prepare(
      "UPDATE meds SET status='active', history_reason=NULL, history_at=NULL, updated_at=? WHERE id=?"
    )
    .run(nowIso(), id);
  res.json(db.prepare('SELECT * FROM meds WHERE id = ?').get(id));
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM meds WHERE id = ?').run(id);
  res.json({ ok: true });
});

module.exports = router;
