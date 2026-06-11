import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import institutionsRouter from './routes/institutions.js';
import holdingsRouter from './routes/holdings.js';
import syncRouter from './routes/sync.js';
import db from './db.js';
import seed from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 11451;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/institutions', institutionsRouter);
app.use('/api/holdings', holdingsRouter);
app.use('/api/sync', syncRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files from client build in production
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(clientDist, 'index.html'));
    }
  });
}

// Seed database if empty
const institutionCount = db.prepare('SELECT COUNT(*) as count FROM institutions').get();
if (institutionCount.count === 0) {
  console.log('Seeding database with demo data...');
  seed();
  console.log('Seed complete.');
}

app.listen(PORT, () => {
  console.log(`Tracker-13F server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
