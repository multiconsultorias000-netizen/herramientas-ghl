import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = process.env.VERCEL
  ? path.resolve('/tmp', 'multiconsultorias-data')
  : path.resolve(__dirname, 'data');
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
  ensureStorage();
  try {
    const raw = fs.readFileSync(CASES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCases(cases: StoredCase[]): void {
  ensureStorage();
  fs.writeFileSync(CASES_FILE, JSON.stringify(cases.slice(0, 200), null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'multiconsultorias-suite', timestamp: new Date().toISOString() });
  });

  app.get('/api/cases', (_req, res) => {
    const cases = readCases();
    res.json({ cases });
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

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Multiconsultorias host activo en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error al iniciar el servidor:', err);
  process.exit(1);
});
