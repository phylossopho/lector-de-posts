import { parseMemory } from './memory';
import type { Author, DataBundle, Post } from './types';

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${path} (${response.status})`);
  }
  return (await response.json()) as T;
}

export async function loadData(): Promise<DataBundle> {
  const base = import.meta.env.BASE_URL;
  const [authors, posts, memory] = await Promise.all([
    fetchJson<Author[]>(`${base}data/authors.json`),
    fetchJson<Post[]>(`${base}data/posts.json`),
    // La memoria es opcional: si no existe, se empieza sin historial.
    fetchJson<unknown>(`${base}data/memory.json`).catch(() => null),
  ]);

  if (!Array.isArray(authors) || !Array.isArray(posts)) {
    throw new Error('Los archivos de datos deben contener listas JSON.');
  }

  const parsedMemory = memory ? parseMemory(memory) : null;
  if (memory && !parsedMemory) {
    console.warn('[lector] public/data/memory.json no tiene el formato esperado; se ignora.');
  }

  // Se devuelven todos los posts y autores: la lista blanca efectiva se aplica
  // en la app para poder añadir o quitar autores sin recargar los datos.
  return { authors, posts, memory: parsedMemory };
}
