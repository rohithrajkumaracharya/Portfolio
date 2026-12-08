import { ProjectItem } from '../data/projects';
import { DrawingOverridesMap, normalizeOverridesMap } from './drawingStorage';

export interface ServerArchiveConfig {
  version: number;
  drawings: DrawingOverridesMap;
  customProjects: ProjectItem[];
  updatedAt: string;
}

function normalizeCustomProjects(raw: unknown): ProjectItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is ProjectItem =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as ProjectItem).id === 'string' &&
      typeof (item as ProjectItem).title === 'string'
  );
}

async function fetchJsonConfig(url: string): Promise<ServerArchiveConfig | null> {
  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }
    const data = (await res.json()) as Record<string, unknown>;
    return {
      version: 2,
      drawings: normalizeOverridesMap(data.drawings),
      customProjects: normalizeCustomProjects(data.customProjects),
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
    };
  } catch {
    return null;
  }
}

export async function fetchServerArchiveConfig(): Promise<ServerArchiveConfig | null> {
  const live = await fetchJsonConfig('/api/archive-config');
  if (
    live &&
    (Object.keys(live.drawings).length > 0 || live.customProjects.length > 0)
  ) {
    return live;
  }

  // Fallback to bundled static archive config (e.g. Shared Preview static builds or fresh containers)
  const bundled = await fetchJsonConfig('/default-archive-config.json');
  if (
    bundled &&
    (Object.keys(bundled.drawings).length > 0 || bundled.customProjects.length > 0)
  ) {
    return bundled;
  }

  return live ?? bundled;
}

export async function pushServerArchiveConfig(
  drawings: DrawingOverridesMap,
  customProjects: ProjectItem[]
): Promise<{ ok: boolean; config?: ServerArchiveConfig }> {
  try {
    const res = await fetch('/api/archive-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        version: 2,
        drawings,
        customProjects,
      }),
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { ok: false };
    }
    const data = (await res.json()) as Record<string, unknown>;
    return {
      ok: true,
      config: {
        version: 2,
        drawings: normalizeOverridesMap(data.drawings),
        customProjects: normalizeCustomProjects(data.customProjects),
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
      },
    };
  } catch {
    return { ok: false };
  }
}
