/** Petites fonctions localStorage tolérantes aux erreurs (navigation privée, quotas…). */

export const STORAGE_KEYS = {
  opened: 'advent:opened:v1',
  test: 'advent:test:v1',
  testAccess: 'advent:test-access',
} as const;

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* stockage indisponible : on ignore */
  }
}

export function removeKey(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
