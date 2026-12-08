export interface DrawingMediaItem {
  id: string;
  src: string;
  caption?: string;
  fileName?: string;
}

export interface DrawingOverride {
  items: DrawingMediaItem[];
  fit: 'cover' | 'contain';
  surface: 'dark' | 'light';
  updatedAt: string;
}

export type DrawingOverridesMap = Record<string, DrawingOverride>;

const STORAGE_KEY = 'rcw_drawing_overrides_v1';

export function createMediaId(): string {
  return `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeDrawingOverride(raw: unknown): DrawingOverride | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const fit: 'cover' | 'contain' = obj.fit === 'cover' ? 'cover' : 'contain';
  const surface: 'dark' | 'light' = obj.surface === 'light' ? 'light' : 'dark';
  const updatedAt = typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString();

  // Modern multi-photo format
  if (Array.isArray(obj.items)) {
    const items: DrawingMediaItem[] = obj.items
      .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
      .map((entry, idx) => ({
        id: typeof entry.id === 'string' ? entry.id : `legacy-${idx}-${createMediaId()}`,
        src: typeof entry.src === 'string' ? entry.src : '',
        caption: typeof entry.caption === 'string' ? entry.caption : undefined,
        fileName: typeof entry.fileName === 'string' ? entry.fileName : undefined,
      }))
      .filter((item) => item.src.length > 0);

    if (items.length === 0) return null;
    return { items, fit, surface, updatedAt };
  }

  // Legacy single-photo format migration
  if (typeof obj.src === 'string' && obj.src.length > 0) {
    return {
      items: [
        {
          id: createMediaId(),
          src: obj.src,
          fileName: typeof obj.fileName === 'string' ? obj.fileName : undefined,
        },
      ],
      fit,
      surface,
      updatedAt,
    };
  }

  return null;
}

export function normalizeOverridesMap(raw: unknown): DrawingOverridesMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: DrawingOverridesMap = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const normalized = normalizeDrawingOverride(value);
    if (normalized) {
      result[key] = normalized;
    }
  }
  return result;
}

export function loadDrawingOverrides(): DrawingOverridesMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return normalizeOverridesMap(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function saveDrawingOverrides(
  overrides: DrawingOverridesMap
): { ok: boolean; quotaExceeded?: boolean; error?: string } {
  try {
    const cleaned = normalizeOverridesMap(overrides);
    if (Object.keys(cleaned).length === 0) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    }
    return { ok: true };
  } catch (err) {
    const isQuota = err instanceof Error && err.name === 'QuotaExceededError';
    const message = isQuota
      ? 'Browser local cache limit reached (saved to server).'
      : 'Unable to persist drawing overrides in local storage.';
    return { ok: false, quotaExceeded: isQuota, error: message };
  }
}

function readAsRawDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unexpected file format.'));
      }
    };
    reader.readAsDataURL(file);
  });
}

export async function readImageFileAsDataUrl(file: File): Promise<string> {
  const isSvg =
    file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

  if (isSvg || file.size <= 300 * 1024) {
    return readAsRawDataUrl(file);
  }

  // Downscale oversized raster photos (e.g. mobile camera roll) to max 1440px
  const objectUrl = URL.createObjectURL(file);
  try {
    const compressed = await new Promise<string | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1440;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        // Safari / older WebViews silently fall back to huge PNG when WebP encode is unsupported;
        // detect that and fall back to compact JPEG so mobile browsers load fast.
        const webpUrl = canvas.toDataURL('image/webp', 0.85);
        if (webpUrl.startsWith('data:image/webp')) {
          resolve(webpUrl);
          return;
        }
        const jpegUrl = canvas.toDataURL('image/jpeg', 0.84);
        resolve(jpegUrl);
      };
      img.onerror = () => resolve(null);
      img.src = objectUrl;
    });

    if (compressed) {
      return compressed;
    }
    return await readAsRawDataUrl(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
