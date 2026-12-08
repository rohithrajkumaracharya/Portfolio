import { ProjectItem } from '../data/projects';
import { DrawingOverridesMap, normalizeOverridesMap } from './drawingStorage';

export interface ServerArchiveConfig {
  version: number;
  drawings: DrawingOverridesMap;
  customProjects: ProjectItem[];
  updatedAt: string;
}

export type DevAuthMode = 'env' | 'claimed' | 'unclaimed';

export interface DevAuthStatusResponse {
  mode: DevAuthMode;
  configured: boolean;
  authenticated: boolean;
}

export interface DevAuthActionResult {
  ok: boolean;
  token?: string;
  mode?: DevAuthMode;
  expiresAt?: number;
  error?: string;
  status?: number;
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
  customProjects: ProjectItem[],
  authToken?: string | null
): Promise<{ ok: boolean; unauthorized?: boolean; config?: ServerArchiveConfig }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const res = await fetch('/api/archive-config', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        version: 2,
        drawings,
        customProjects,
      }),
    });
    if (res.status === 401) {
      return { ok: false, unauthorized: true };
    }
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

export async function fetchDevAuthStatus(
  authToken?: string | null
): Promise<DevAuthStatusResponse | null> {
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const res = await fetch('/api/dev-auth/status', {
      method: 'GET',
      cache: 'no-store',
      headers,
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }
    const data = (await res.json()) as Partial<DevAuthStatusResponse>;
    if (
      data.mode !== 'env' &&
      data.mode !== 'claimed' &&
      data.mode !== 'unclaimed'
    ) {
      return null;
    }
    return {
      mode: data.mode,
      configured: Boolean(data.configured),
      authenticated: Boolean(data.authenticated),
    };
  } catch {
    return null;
  }
}

async function postDevAuth(
  endpoint: string,
  payload: Record<string, string>,
  authToken?: string | null
): Promise<DevAuthActionResult> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        status: res.status,
        error: 'Authentication server is unavailable.',
      };
    }

    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        mode:
          data.mode === 'env' || data.mode === 'claimed' || data.mode === 'unclaimed'
            ? data.mode
            : undefined,
        error:
          typeof data.error === 'string'
            ? data.error
            : 'Passcode verification failed.',
      };
    }

    return {
      ok: true,
      status: res.status,
      token: typeof data.token === 'string' ? data.token : undefined,
      mode:
        data.mode === 'env' || data.mode === 'claimed' || data.mode === 'unclaimed'
          ? data.mode
          : undefined,
      expiresAt: typeof data.expiresAt === 'number' ? data.expiresAt : undefined,
    };
  } catch {
    return {
      ok: false,
      error: 'Network error while verifying passcode.',
    };
  }
}

export function setupDevPasscode(passcode: string): Promise<DevAuthActionResult> {
  return postDevAuth('/api/dev-auth/setup', { passcode });
}

export function verifyDevPasscode(passcode: string): Promise<DevAuthActionResult> {
  return postDevAuth('/api/dev-auth/verify', { passcode });
}

export function changeDevPasscode(
  currentPasscode: string,
  newPasscode: string,
  authToken: string
): Promise<DevAuthActionResult> {
  return postDevAuth(
    '/api/dev-auth/change',
    { currentPasscode, newPasscode },
    authToken
  );
}
