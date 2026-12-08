import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);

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
const DEV_AUTH_PATH = path.join(DATA_DIR, 'dev-auth.json');

const SESSION_SECRET =
  process.env.DEV_PANEL_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_FAILURES = 8;

const ALLOWED_IMAGE_EXTS = new Set(['png', 'jpg', 'webp', 'gif', 'avif', 'svg']);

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

interface StoredDevAuth {
  version: 1;
  salt: string;
  hash: string;
  updatedAt: string;
}

interface SessionTokenPayload {
  sub: 'dev-panel';
  iat: number;
  exp: number;
}

type AuthMode = 'env' | 'claimed' | 'unclaimed';

const DEFAULT_CONFIG: ArchiveConfigPayload = {
  version: 2,
  drawings: {},
  customProjects: [],
  updatedAt: new Date(0).toISOString(),
};

let minTokenIssuedAt = 0;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getEnvPasscode(): string {
  return process.env.DEV_PANEL_PASSCODE?.trim() ?? '';
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Digest(a), sha256Digest(b));
}

async function hashPasscode(passcode: string, saltHex?: string): Promise<{ salt: string; hash: string }> {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = (await scryptAsync(passcode, salt, 64)) as Buffer;
  return { salt, hash: derived.toString('hex') };
}

async function verifyScryptPasscode(passcode: string, stored: StoredDevAuth): Promise<boolean> {
  const derived = (await scryptAsync(passcode, stored.salt, 64)) as Buffer;
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

async function readStoredDevAuth(): Promise<StoredDevAuth | null> {
  try {
    const raw = await fs.readFile(DEV_AUTH_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredDevAuth> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.salt !== 'string' ||
      typeof parsed.hash !== 'string' ||
      parsed.salt.length === 0 ||
      parsed.hash.length === 0
    ) {
      return null;
    }
    return {
      version: 1,
      salt: parsed.salt,
      hash: parsed.hash,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function getAuthMode(): Promise<AuthMode> {
  if (getEnvPasscode().length > 0) return 'env';
  const stored = await readStoredDevAuth();
  return stored ? 'claimed' : 'unclaimed';
}

function signSessionToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const payload: SessionTokenPayload = {
    sub: 'dev-panel',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return {
    token: `${payloadB64}.${sigB64}`,
    expiresAt: payload.exp,
  };
}

function verifySessionToken(token: string | undefined): SessionTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as Partial<SessionTokenPayload>;
    if (
      parsed.sub !== 'dev-panel' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    const now = Date.now();
    if (parsed.exp <= now || parsed.iat < minTokenIssuedAt) {
      return null;
    }
    return parsed as SessionTokenPayload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || typeof auth !== 'string') return undefined;
  const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return match ? match[1].trim() : undefined;
}

function requireDevAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Dev Panel passcode authentication required.' });
    return;
  }
  next();
}

function getRateLimitKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'local';
}

function checkRateLimit(key: string): { blocked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = failedAttempts.get(key);
  if (!entry) return { blocked: false, retryAfterSec: 0 };
  if (entry.resetAt <= now) {
    failedAttempts.delete(key);
    return { blocked: false, retryAfterSec: 0 };
  }
  if (entry.count >= RATE_LIMIT_MAX_FAILURES) {
    return {
      blocked: true,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { blocked: false, retryAfterSec: 0 };
}

function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(key: string): void {
  failedAttempts.delete(key);
}

function validatePasscodeInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (raw.length < 4 || raw.length > 128 || raw.trim().length < 4) {
    return null;
  }
  return raw;
}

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

async function writeConfinedFile(baseDir: string, fileName: string, buffer: Buffer): Promise<void> {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, fileName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid upload path.');
  }
  await fs.writeFile(resolvedTarget, buffer);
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
    const safeProjId = projId.replace(/[^a-zA-Z0-9_-]/g, '') || 'project';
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
      if (!ALLOWED_IMAGE_EXTS.has(ext)) {
        continue;
      }

      const safeId = (item.id ?? `img-${idx}`).replace(/[^a-zA-Z0-9_-]/g, '') || `img-${idx}`;
      const fileName = `${safeProjId}-${idx + 1}-${safeId}.${ext}`;
      const buffer = Buffer.from(match[2], 'base64');

      if (canWritePublicMedia) {
        await writeConfinedFile(PUBLIC_MEDIA_DIR, fileName, buffer);
        nextItems.push({ ...item, src: `/archive-media/${fileName}` });
      } else {
        await writeConfinedFile(UPLOADS_DIR, fileName, buffer);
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
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '50mb' }));
  app.use('/api/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/dev-auth/status', async (req, res) => {
    try {
      const mode = await getAuthMode();
      const tokenPayload = verifySessionToken(extractBearerToken(req));
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        mode,
        configured: mode !== 'unclaimed',
        authenticated: Boolean(tokenPayload),
      });
    } catch {
      res.status(500).json({ error: 'Failed to inspect Dev Panel auth status.' });
    }
  });

  app.post('/api/dev-auth/setup', async (req, res) => {
    try {
      if (getEnvPasscode().length > 0) {
        res.status(409).json({
          error: 'Passcode is already managed via server environment configuration.',
        });
        return;
      }

      const body = req.body as { passcode?: unknown } | undefined;
      const passcode = validatePasscodeInput(body?.passcode);
      if (!passcode) {
        res.status(400).json({ error: 'Passcode must be between 4 and 128 characters.' });
        return;
      }

      await fs.mkdir(DATA_DIR, { recursive: true });
      const { salt, hash } = await hashPasscode(passcode);
      const record: StoredDevAuth = {
        version: 1,
        salt,
        hash,
        updatedAt: new Date().toISOString(),
      };

      try {
        await fs.writeFile(DEV_AUTH_PATH, JSON.stringify(record, null, 2), {
          encoding: 'utf8',
          flag: 'wx',
          mode: 0o600,
        });
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code === 'EEXIST') {
          res.status(409).json({
            error: 'A passcode has already been set. Enter your existing passcode to unlock.',
          });
          return;
        }
        throw err;
      }

      minTokenIssuedAt = Date.now();
      const session = signSessionToken();
      res.setHeader('Cache-Control', 'no-store');
      res.status(201).json({
        ok: true,
        mode: 'claimed' as AuthMode,
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch {
      res.status(500).json({ error: 'Failed to initialize Dev Panel passcode.' });
    }
  });

  app.post('/api/dev-auth/verify', async (req, res) => {
    try {
      const rateKey = getRateLimitKey(req);
      const limit = checkRateLimit(rateKey);
      if (limit.blocked) {
        res.setHeader('Retry-After', String(limit.retryAfterSec));
        res.status(429).json({
          error: `Too many incorrect attempts. Try again in ${limit.retryAfterSec}s.`,
        });
        return;
      }

      const body = req.body as { passcode?: unknown } | undefined;
      const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
      if (!passcode) {
        res.status(400).json({ error: 'Enter your passcode.' });
        return;
      }

      const envPasscode = getEnvPasscode();
      let valid = false;
      let mode: AuthMode = 'env';

      if (envPasscode.length > 0) {
        valid = timingSafeCompareStrings(passcode, envPasscode);
        mode = 'env';
      } else {
        const stored = await readStoredDevAuth();
        if (!stored) {
          res.status(409).json({
            error: 'No passcode has been configured yet.',
            mode: 'unclaimed' as AuthMode,
          });
          return;
        }
        valid = await verifyScryptPasscode(passcode, stored);
        mode = 'claimed';
      }

      if (!valid) {
        recordFailedAttempt(rateKey);
        res.status(401).json({ error: 'Incorrect passcode.' });
        return;
      }

      clearFailedAttempts(rateKey);
      const session = signSessionToken();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        mode,
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch {
      res.status(500).json({ error: 'Failed to verify passcode.' });
    }
  });

  app.post('/api/dev-auth/change', requireDevAuth, async (req, res) => {
    try {
      if (getEnvPasscode().length > 0) {
        res.status(409).json({
          error: 'Passcode is controlled by the DEV_PANEL_PASSCODE environment secret.',
        });
        return;
      }

      const body = req.body as { currentPasscode?: unknown; newPasscode?: unknown } | undefined;
      const currentPasscode =
        typeof body?.currentPasscode === 'string' ? body.currentPasscode : '';
      const newPasscode = validatePasscodeInput(body?.newPasscode);

      if (!currentPasscode) {
        res.status(400).json({ error: 'Enter your current passcode.' });
        return;
      }
      if (!newPasscode) {
        res.status(400).json({ error: 'New passcode must be between 4 and 128 characters.' });
        return;
      }

      const stored = await readStoredDevAuth();
      if (!stored) {
        res.status(409).json({ error: 'No stored passcode exists to update.' });
        return;
      }

      const valid = await verifyScryptPasscode(currentPasscode, stored);
      if (!valid) {
        res.status(401).json({ error: 'Current passcode is incorrect.' });
        return;
      }

      const { salt, hash } = await hashPasscode(newPasscode);
      const nextRecord: StoredDevAuth = {
        version: 1,
        salt,
        hash,
        updatedAt: new Date().toISOString(),
      };

      await fs.mkdir(DATA_DIR, { recursive: true });
      const tmpPath = `${DEV_AUTH_PATH}.${Date.now()}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(nextRecord, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
      await fs.rename(tmpPath, DEV_AUTH_PATH);

      minTokenIssuedAt = Date.now();
      const session = signSessionToken();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        mode: 'claimed' as AuthMode,
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch {
      res.status(500).json({ error: 'Failed to update passcode.' });
    }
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

  app.post('/api/archive-config', requireDevAuth, async (req, res) => {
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
