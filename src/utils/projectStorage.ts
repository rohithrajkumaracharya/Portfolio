import { ProjectItem } from '../data/projects';

const CUSTOM_PROJECTS_KEY = 'rcw_custom_projects_v1';

export function loadCustomProjects(): ProjectItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ProjectItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ProjectItem).id === 'string' &&
        typeof (item as ProjectItem).title === 'string'
    );
  } catch {
    return [];
  }
}

export function saveCustomProjects(
  projects: ProjectItem[]
): { ok: boolean; quotaExceeded?: boolean; error?: string } {
  try {
    if (projects.length === 0) {
      localStorage.removeItem(CUSTOM_PROJECTS_KEY);
    } else {
      localStorage.setItem(CUSTOM_PROJECTS_KEY, JSON.stringify(projects));
    }
    return { ok: true };
  } catch (err) {
    const isQuota = err instanceof Error && err.name === 'QuotaExceededError';
    const message = isQuota
      ? 'Browser local cache limit reached (saved to server).'
      : 'Unable to save custom projects to local storage.';
    return { ok: false, quotaExceeded: isQuota, error: message };
  }
}

export function getNextProjectNumber(allProjects: ProjectItem[]): string {
  const maxNum = allProjects.reduce((max, p) => {
    const parsed = parseInt(p.num, 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 11);
  return String(maxNum + 1).padStart(2, '0');
}
