import type { Author } from './types';

/**
 * Cambios locales sobre la lista blanca de `public/data/authors.json`.
 * `removed` guarda ids de autores del archivo que se han retirado y `added`
 * autores nuevos (o versiones modificadas de los del archivo).
 */
export interface AuthorOverrides {
  added: Author[];
  removed: string[];
}

export interface AuthorDraft {
  id: string;
  name: string;
  color: string;
  url: string;
  verified: boolean;
}

export const EMPTY_AUTHOR_OVERRIDES: AuthorOverrides = { added: [], removed: [] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Normaliza una entrada de autor y descarta las que no tienen id y nombre. */
export function normalizeAuthor(value: unknown): Author | null {
  if (!isRecord(value)) return null;
  const id = text(value.id);
  const name = text(value.name);
  if (!id || !name) return null;

  return {
    id,
    name,
    initials: text(value.initials),
    color: text(value.color),
    url: text(value.url),
    verified: value.verified === true ? true : undefined,
  };
}

/** Lee los cambios locales guardados en el navegador. */
export function parseAuthorOverrides(value: unknown): AuthorOverrides | null {
  if (!isRecord(value)) return null;

  const added = Array.isArray(value.added)
    ? value.added
        .map(normalizeAuthor)
        .filter((author): author is Author => author !== null)
    : [];

  const removed = Array.isArray(value.removed)
    ? [
        ...new Set(
          value.removed.filter(
            (id): id is string => typeof id === 'string' && id.trim().length > 0,
          ),
        ),
      ]
    : [];

  return { added, removed };
}

/**
 * Acepta un array de autores o un objeto `{ authors: [...] }`.
 * Devuelve `null` si el archivo no tiene el formato esperado.
 */
export function parseAuthorList(value: unknown): Author[] | null {
  const source = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.authors)
      ? value.authors
      : null;
  if (!source) return null;

  const byId = new Map<string, Author>();
  for (const entry of source) {
    const author = normalizeAuthor(entry);
    if (author) byId.set(author.id, author);
  }

  if (source.length > 0 && byId.size === 0) return null;
  return [...byId.values()];
}

/** Aplica los cambios locales sobre la lista del archivo, sin duplicar ids. */
export function effectiveAuthors(base: Author[], overrides: AuthorOverrides): Author[] {
  const removed = new Set(overrides.removed);
  const byId = new Map<string, Author>();

  for (const author of base) {
    if (!removed.has(author.id)) byId.set(author.id, author);
  }
  for (const author of overrides.added) {
    byId.set(author.id, author);
  }

  return [...byId.values()];
}

export function sameAuthor(a: Author, b: Author): boolean {
  return (
    a.id === b.id &&
    a.name === b.name &&
    (a.initials ?? '') === (b.initials ?? '') &&
    (a.color ?? '') === (b.color ?? '') &&
    (a.url ?? '') === (b.url ?? '') &&
    Boolean(a.verified) === Boolean(b.verified)
  );
}

/**
 * Convierte una lista completa (por ejemplo, un JSON importado) en cambios
 * locales respecto a `authors.json`.
 */
export function overridesFromList(base: Author[], list: Author[]): AuthorOverrides {
  const baseById = new Map(base.map((author) => [author.id, author]));
  const ids = new Set(list.map((author) => author.id));

  const removed = base.filter((author) => !ids.has(author.id)).map((author) => author.id);
  const added = list.filter((author) => {
    const original = baseById.get(author.id);
    return !original || !sameAuthor(original, author);
  });

  return { added, removed };
}

/** Genera un id estable a partir del nombre mientras el usuario no lo edite. */
export function slugifyAuthorId(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Devuelve un mensaje de error o `null` si el borrador es válido. */
export function validateAuthorDraft(draft: AuthorDraft, existingIds: Set<string>): string | null {
  const id = draft.id.trim();
  const name = draft.name.trim();

  if (!name) return 'El nombre es obligatorio.';
  if (!id) return 'El identificador es obligatorio.';
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id)) {
    return 'El identificador solo admite letras, números, puntos, guiones y guiones bajos.';
  }
  if (existingIds.has(id)) return 'Ya hay un autor con ese identificador.';
  if (draft.color.trim() && !/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(draft.color.trim())) {
    return 'El color debe ser hexadecimal, por ejemplo #7A5AF8.';
  }
  if (draft.url.trim()) {
    try {
      const url = new URL(draft.url.trim());
      if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('protocolo');
    } catch {
      return 'La URL debe empezar por http:// o https://.';
    }
  }

  return null;
}
