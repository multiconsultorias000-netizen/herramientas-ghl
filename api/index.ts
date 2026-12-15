import express from 'express';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(express.json({ limit: '1mb' }));

const DATA_DIR = path.resolve('/tmp', 'multiconsultorias-data');
const CASES_FILE = path.join(DATA_DIR, 'cases.json');

interface StoredCase {
  id: string;
  savedAt: string;
  [key: string]: unknown;
}

function ensureStorage(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(CASES_FILE)) {
    fs.writeFileSync(CASES_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

function readCases(): StoredCase[] {
  try {
    ensureStorage();
    const raw = fs.readFileSync(CASES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCases(cases: StoredCase[]): void {
  try {
    ensureStorage();
    fs.writeFileSync(CASES_FILE, JSON.stringify(cases.slice(0, 200), null, 2), 'utf-8');
  } catch {
    // Graceful fallback if filesystem unavailable
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'multiconsultorias-suite', runtime: 'vercel-serverless' });
});

app.get('/api/cases', (_req, res) => {
  res.json({ cases: readCases() });
});

app.post('/api/cases', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || typeof body.id !== 'string' || !body.id.trim()) {
    res.status(400).json({ error: 'Expediente inválido' });
    return;
  }

  const cases = readCases();
  const filtered = cases.filter((c) => c.id !== body.id);
  const updated = [body as StoredCase, ...filtered];
  writeCases(updated);
  res.status(201).json({ cases: updated });
});

app.delete('/api/cases/:id', (req, res) => {
  const id = req.params.id;
  const cases = readCases();
  const updated = cases.filter((c) => c.id !== id);
  writeCases(updated);
  res.json({ cases: updated });
});

export default app;
