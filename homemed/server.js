require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { initDb } = require('./db');
const authRouter = require('./routes/auth');
const medsRouter = require('./routes/meds');
const scanRouter = require('./routes/scan');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize SQLite (creates tables, seeds Admin/Admin user on first run)
initDb();

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// API routes
app.use('/api/auth', authRouter);
app.use('/api/meds', medsRouter);
app.use('/api/scan', scanRouter);

// Health check
app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Serve built client (production)
const clientDist = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
} else {
  app.get('/', (_req, res) =>
    res.send(
      '<h1>HomeMed API is running.</h1><p>Client not built. Run <code>npm run build</code>.</p>'
    )
  );
}

app.listen(PORT, () => console.log(`HomeMed listening on port ${PORT}`));
