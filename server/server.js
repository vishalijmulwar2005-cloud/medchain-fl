import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { actor } from './middleware/actor.js';
import { seedDatabase } from './seed/seedData.js';
import { ensureGenesis } from './blockchain/ledger.js';
import hospitals from './routes/hospitals.js';
import patients from './routes/patients.js';
import access from './routes/access.js';
import training from './routes/training.js';
import blockchain from './routes/blockchain.js';
import stats from './routes/stats.js';
import audit from './routes/audit.js';
import diseases from './routes/diseases.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use('/api', actor);

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'medchain-fl' }));
app.use('/api/hospitals', hospitals);
app.use('/api/patients', patients);
app.use('/api/access', access);
app.use('/api/training', training);
app.use('/api/blockchain', blockchain);
app.use('/api/stats', stats);
app.use('/api/audit', audit);
app.use('/api/diseases', diseases);

// In production, the same server also serves the built website (client/dist).
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use((req, res) => res.status(404).json({ error: `No route for ${req.method} ${req.path}` }));
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medchain_fl');
if (await seedDatabase()) console.log('First run: demo consortium seeded.');
await ensureGenesis();
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
