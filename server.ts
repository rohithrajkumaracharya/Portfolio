import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const PUBLIC_MEDIA_DIR = path.join(PUBLIC_DIR, 'archive-media');
const CONFIG_PATH = path.join(DATA_DIR, 'archive-config.json');
const PUBLIC_DEFAULT_CONFIG_PATH = path.join(PUBLIC_DIR, 'default-archive-config.json');

interface DrawingMediaItemPayload {
  id?: string;
  src?: string;
  caption?: string;
  fileName?: string;
}

interface DrawingOverridePayload {
  items?: DrawingMediaItemPayload[];
  fit?: string;
  surface?: string;
  updatedAt?: string;
}

interface ArchiveConfigPayload {
  version: number;
  drawings: Record<string, DrawingOverridePayload>;
  customProjects: unknown[];
  updatedAt: string;
}

const DEFAULT_CONFIG: ArchiveConfigPayload = {
  version: 2,
  drawings: {},
  customProjects: [],
  updatedAt: new Date(0).toISOString(),
};

async function readJsonFile(filePath: string): Promise<ArchiveConfigPayload | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ArchiveConfigPayload> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      version: 2,
      drawings:
        parsed.drawings && typeof parsed.drawings === 'object' && !Array.isArray(parsed.drawings)
          ? (parsed.drawings as Record<string, DrawingOverridePayload>)
          : {},
      customProjects: Array.isArray(parsed.customProjects) ? parsed.customProjects : [],
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function readArchiveConfig(): Promise<ArchiveConfigPayload> {
  const fromData = await readJsonFile(CONFIG_PATH);
  if (
    fromData &&
    (Object.keys(fromData.drawings).length > 0 || fromData.customProjects.length > 0)
  ) {
    return fromData;
  }
  const fromPublic = await readJsonFile(PUBLIC_DEFAULT_CONFIG_PATH);
  if (fromPublic) return fromPublic;
  return fromData ?? { ...DEFAULT_CONFIG };
}

async function externalizeDataUrls(
  drawings: Record<string, DrawingOverridePayload>
): Promise<Record<string, DrawingOverridePayload>> {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  let canWritePublicMedia = !IS_PROD;
  if (canWritePublicMedia) {
    try {
      await fs.mkdir(PUBLIC_MEDIA_DIR, { recursive: true });
    } catch {
      canWritePublicMedia = false;
    }
  }

  const nextDrawings: Record<string, DrawingOverridePayload> = {};

  for (const [projId, override] of Object.entries(drawings)) {
    if (!override || typeof override !== 'object' || !Array.isArray(override.items)) {
      continue;
    }
    const safeProjId = projId.replace(/[^a-zA-Z0-9_-]/g, '');
    const nextItems: DrawingMediaItemPayload[] = [];

    for (let idx = 0; idx < override.items.length; idx++) {
      const item = override.items[idx];
      if (!item || typeof item !== 'object' || typeof item.src !== 'string') continue;

      const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(item.src);
      if (!match) {
        nextItems.push(item);
        continue;
      }

      let ext = match[1].toLowerCase();
      if (ext === 'jpeg') ext = 'jpg';
      if (ext === 'svg+xml') ext = 'svg';
      const safeId = (item.id ?? `img-${idx}`).replace(/[^a-zA-Z0-9_-]/g, '');
      const fileName = `${safeProjId}-${idx + 1}-${safeId}.${ext}`;
      const buffer = Buffer.from(match[2], 'base64');

      if (canWritePublicMedia) {
        await fs.writeFile(path.join(PUBLIC_MEDIA_DIR, fileName), buffer);
        nextItems.push({ ...item, src: `/archive-media/${fileName}` });
      } else {
        await fs.writeFile(path.join(UPLOADS_DIR, fileName), buffer);
        nextItems.push({ ...item, src: `/api/uploads/${fileName}` });
      }
    }

    if (nextItems.length > 0) {
      nextDrawings[projId] = { ...override, items: nextItems };
    }
  }

  return nextDrawings;
}

async function writeArchiveConfig(payload: ArchiveConfigPayload): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const serialized = JSON.stringify(payload, null, 2);
  const tempPath = `${CONFIG_PATH}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, serialized, 'utf8');
  await fs.rename(tempPath, CONFIG_PATH);

  if (!IS_PROD) {
    try {
      await fs.mkdir(PUBLIC_DIR, { recursive: true });
      const pubTmp = `${PUBLIC_DEFAULT_CONFIG_PATH}.${Date.now()}.tmp`;
      await fs.writeFile(pubTmp, serialized, 'utf8');
      await fs.rename(pubTmp, PUBLIC_DEFAULT_CONFIG_PATH);
    } catch {
      // Non-fatal if public dir isn't writable
    }
  }
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '50mb' }));
  app.use('/api/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/archive-config', async (_req, res) => {
    try {
      const config = await readArchiveConfig();
      res.setHeader('Cache-Control', 'no-store');
      res.json(config);
    } catch {
      res.status(500).json({ error: 'Failed to load archive configuration.' });
    }
  });

  app.post('/api/archive-config', async (req, res) => {
    try {
      const body = req.body as Partial<ArchiveConfigPayload> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid archive payload.' });
        return;
      }

      const rawDrawings =
        body.drawings && typeof body.drawings === 'object' && !Array.isArray(body.drawings)
          ? (body.drawings as Record<string, DrawingOverridePayload>)
          : {};
      const customProjects = Array.isArray(body.customProjects) ? body.customProjects : [];
      const drawings = await externalizeDataUrls(rawDrawings);

      const nextConfig: ArchiveConfigPayload = {
        version: 2,
        drawings,
        customProjects,
        updatedAt: new Date().toISOString(),
      };

      await writeArchiveConfig(nextConfig);
      res.json(nextConfig);
    } catch {
      res.status(500).json({ error: 'Failed to persist archive configuration.' });
    }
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
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
