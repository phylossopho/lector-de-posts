import { parseAuthorOverrides, type AuthorOverrides } from './authors';
import { parseReadMap } from './memory';
import type { DateFilter, ReadFilter, SortOrder } from './types';

export const STORAGE_KEYS = {
  theme: 'lp.theme',
  sidebar: 'lp.sidebar',
  selected: 'lp.selected',
  saved: 'lp.saved',
  read: 'lp.read',
  scope: 'lp.scope',
  lastVisit: 'lp.lastVisit',
  authors: 'lp.authors',
} as const;

export interface StoredScope {
  read: ReadFilter;
  date: DateFilter;
  sort: SortOrder;
}

/** Vista inicial: novedades sin leer de los últimos siete días. */
export const DEFAULT_SCOPE: StoredScope = {
  read: 'unread',
  date: 'week',
  sort: 'recent',
};

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStored(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento no disponible: la app sigue funcionando */
  }
}

export function hasStored(key: string): boolean {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

/** Lee un array de cadenas y descarta valores corruptos. */
export function readStoredArray(key: string): string[] {
  const value = readStored<unknown>(key, []);
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

/** Historial de lectura local, con migración desde el antiguo array de ids. */
export function readStoredReadMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.read);
    if (raw === null) return {};
    return parseReadMap(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function readStoredScope(): StoredScope {
  const value = readStored<Partial<StoredScope>>(STORAGE_KEYS.scope, DEFAULT_SCOPE);
  return {
    read:
      value.read === 'unread' || value.read === 'read' || value.read === 'all'
        ? value.read
        : DEFAULT_SCOPE.read,
    date:
      value.date === 'week' || value.date === 'month' || value.date === 'all'
        ? value.date
        : DEFAULT_SCOPE.date,
    sort: value.sort === 'recent' || value.sort === 'oldest' ? value.sort : DEFAULT_SCOPE.sort,
  };
}

/** Cambios locales sobre la lista blanca de autores. */
export function readStoredAuthorOverrides(): AuthorOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.authors);
    if (raw === null) return { added: [], removed: [] };
    return parseAuthorOverrides(JSON.parse(raw)) ?? { added: [], removed: [] };
  } catch {
    return { added: [], removed: [] };
  }
}
