import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { createDefaultData } from './src/lib/defaults.ts';
import type { BackupSnapshotInfo, SiapDatabase } from './src/types/siap.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const DB_FILE = path.join(DATA_DIR, 'siap-db.json');

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

function normalizeDb(parsed: Partial<SiapDatabase>): SiapDatabase {
  const defaults = createDefaultData();
  return {
    masuk: Array.isArray(parsed.masuk) ? parsed.masuk : defaults.masuk,
    keluar: Array.isArray(parsed.keluar) ? parsed.keluar : defaults.keluar,
    gtk: Array.isArray(parsed.gtk) ? parsed.gtk : defaults.gtk,
    arsip: Array.isArray(parsed.arsip) ? parsed.arsip : defaults.arsip,
    eks: parsed.eks && typeof parsed.eks === 'object' ? parsed.eks : defaults.eks,
    cfg:
      parsed.cfg && typeof parsed.cfg === 'object'
        ? { ...defaults.cfg, ...parsed.cfg }
        : defaults.cfg,
    siswa: Array.isArray(parsed.siswa) ? parsed.siswa : defaults.siswa,
    mutasi: Array.isArray(parsed.mutasi) ? parsed.mutasi : defaults.mutasi,
    kurikulum: Array.isArray(parsed.kurikulum) ? parsed.kurikulum : defaults.kurikulum,
    sarpras: Array.isArray(parsed.sarpras) ? parsed.sarpras : defaults.sarpras,
    keuangan: Array.isArray(parsed.keuangan) ? parsed.keuangan : defaults.keuangan,
    humas: Array.isArray(parsed.humas) ? parsed.humas : defaults.humas,
  };
}

function readDb(): SiapDatabase {
  ensureDirs();
  if (!fs.existsSync(DB_FILE)) {
    const seed = createDefaultData();
    writeDb(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return normalizeDb(JSON.parse(raw) as Partial<SiapDatabase>);
  } catch {
    const seed = createDefaultData();
    writeDb(seed);
    return seed;
  }
}

function writeDb(data: SiapDatabase): void {
  ensureDirs();
  const tempPath = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_FILE);
}

function validatePayload(body: unknown): body is Partial<SiapDatabase> {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  return (
    Array.isArray(b.masuk) &&
    Array.isArray(b.keluar) &&
    Array.isArray(b.gtk) &&
    Array.isArray(b.arsip) &&
    typeof b.eks === 'object' &&
    b.eks !== null &&
    typeof b.cfg === 'object' &&
    b.cfg !== null
  );
}

function safeBackupName(rawName: string): string | null {
  const base = path.basename(rawName);
  if (!/^[a-zA-Z0-9._-]+\.json$/.test(base)) return null;
  return base;
}

function listBackups(): BackupSnapshotInfo[] {
  ensureDirs();
  const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.endsWith('.json'));
  const items: BackupSnapshotInfo[] = files.map((name) => {
    const stat = fs.statSync(path.join(BACKUP_DIR, name));
    return {
      name,
      createdAt: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    };
  });
  return items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

function createBackupSnapshot(): BackupSnapshotInfo {
  ensureDirs();
  const current = readDb();
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '-',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0'),
  ].join('');
  const name = `siap-backup-${stamp}.json`;
  const target = path.join(BACKUP_DIR, name);
  fs.writeFileSync(target, JSON.stringify(current, null, 2), 'utf-8');
  const stat = fs.statSync(target);
  return {
    name,
    createdAt: stat.mtime.toISOString(),
    sizeBytes: stat.size,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/siap', (_req, res) => {
    try {
      const data = readDb();
      res.json(data);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal membaca database.',
      });
    }
  });

  app.put('/api/siap', (req, res) => {
    if (!validatePayload(req.body)) {
      res.status(400).json({ error: 'Format payload SIAP tidak valid.' });
      return;
    }
    try {
      const normalized = normalizeDb(req.body);
      writeDb(normalized);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan data.',
      });
    }
  });

  app.post('/api/siap/reset', (_req, res) => {
    try {
      // Auto-snapshot before reset so no data is accidentally lost
      if (fs.existsSync(DB_FILE)) {
        createBackupSnapshot();
      }
      const seed = createDefaultData();
      writeDb(seed);
      res.json(seed);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal mereset data.',
      });
    }
  });

  // Database Backup Snapshot Endpoints
  app.get('/api/siap/backups', (_req, res) => {
    try {
      res.json(listBackups());
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal membaca daftar backup.',
      });
    }
  });

  app.post('/api/siap/backups', (_req, res) => {
    try {
      const created = createBackupSnapshot();
      res.status(201).json(created);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal membuat backup database.',
      });
    }
  });

  app.post('/api/siap/backups/:name/restore', (req, res) => {
    const safe = safeBackupName(req.params.name);
    if (!safe) {
      res.status(400).json({ error: 'Nama file backup tidak valid.' });
      return;
    }
    const target = path.join(BACKUP_DIR, safe);
    if (!fs.existsSync(target)) {
      res.status(404).json({ error: 'File backup tidak ditemukan.' });
      return;
    }
    try {
      const raw = fs.readFileSync(target, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<SiapDatabase>;
      const restored = normalizeDb(parsed);
      writeDb(restored);
      res.json(restored);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memulihkan backup.',
      });
    }
  });

  app.get('/api/siap/backups/:name/download', (req, res) => {
    const safe = safeBackupName(req.params.name);
    if (!safe) {
      res.status(400).json({ error: 'Nama file backup tidak valid.' });
      return;
    }
    const target = path.join(BACKUP_DIR, safe);
    if (!fs.existsSync(target)) {
      res.status(404).json({ error: 'File backup tidak ditemukan.' });
      return;
    }
    res.download(target, safe);
  });

  app.delete('/api/siap/backups/:name', (req, res) => {
    const safe = safeBackupName(req.params.name);
    if (!safe) {
      res.status(400).json({ error: 'Nama file backup tidak valid.' });
      return;
    }
    const target = path.join(BACKUP_DIR, safe);
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIAP Sekolah server running at http://localhost:${PORT}`);
  });
}

startServer();
