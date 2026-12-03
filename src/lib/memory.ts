import type { MemoryFile } from './types';

export const MEMORY_VERSION = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Convierte el historial guardado en un mapa id → fecha ISO.
 * Acepta el formato actual (objeto) y el antiguo (array de ids).
 */
export function parseReadMap(value: unknown): Record<string, string> {
  const now = new Date().toISOString();
  const result: Record<string, string> = {};

  if (Array.isArray(value)) {
    for (const id of value) {
      if (typeof id === 'string' && id.length > 0) result[id] = now;
    }
    return result;
  }

  if (!isRecord(value)) return result;

  for (const [id, entry] of Object.entries(value)) {
    if (!id) continue;
    if (typeof entry === 'string' && !Number.isNaN(Date.parse(entry))) {
      result[id] = entry;
    } else if (entry === true) {
      result[id] = now;
    }
  }

  return result;
}

/** Valida un archivo de memoria y descarta entradas corruptas. */
export function parseMemory(input: unknown): MemoryFile | null {
  if (!isRecord(input)) return null;
  if (!('read' in input) && !('saved' in input)) return null;

  const read = 'read' in input ? parseReadMap(input.read) : {};
  const saved = Array.isArray(input.saved)
    ? [
        ...new Set(
          input.saved.filter((id): id is string => typeof id === 'string' && id.length > 0),
        ),
      ]
    : [];

  return {
    version: typeof input.version === 'number' ? input.version : MEMORY_VERSION,
    updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : undefined,
    read,
    saved,
    lastVisit: typeof input.lastVisit === 'string' ? input.lastVisit : undefined,
  };
}

export function buildMemory(
  read: Record<string, string>,
  saved: Iterable<string>,
  lastVisit?: string | null,
): MemoryFile {
  return {
    version: MEMORY_VERSION,
    updatedAt: new Date().toISOString(),
    read: { ...read },
    saved: [...saved],
    lastVisit: lastVisit ?? undefined,
  };
}

export function emptyMemory(): MemoryFile {
  return { version: MEMORY_VERSION, read: {}, saved: [] };
}
