export type PostType = 'video' | 'image' | 'text';

export type ViewFilter = 'all' | PostType | 'saved';

export type SortOrder = 'recent' | 'oldest';

export type ReadFilter = 'unread' | 'all' | 'read';

export type DateFilter = 'week' | 'month' | 'all';

export interface ScopeCounts {
  total: number;
  unread: number;
  read: number;
  week: number;
  month: number;
  weekUnread: number;
  weekRead: number;
  monthUnread: number;
  monthRead: number;
}

export interface Author {
  id: string;
  name: string;
  initials?: string;
  color?: string;
  url?: string;
  verified?: boolean;
}

export interface PostMedia {
  /** URL del plugin de Facebook. Si falta, se deduce de `post.url`. */
  embedUrl?: string;
  /** Vídeo nativo (MP4/WebM) que se reproduce dentro de la app. */
  videoUrl?: string;
  /** Imagen directa para mostrar y ampliar en el lightbox. */
  imageUrl?: string;
  /** Imagen de portada para vídeos. */
  posterImage?: string;
  /** Clave de degradado cuando no hay imagen. */
  poster?: string;
  caption?: string;
  duration?: string;
}

export interface PostStats {
  likes: number;
  comments: number;
  shares: number;
}

export interface PostComment {
  id: string;
  author: string;
  initials?: string;
  color?: string;
  text: string;
  timeLabel?: string;
}

export interface PostHighlight {
  label: string;
  text: string;
}

export interface Post {
  id: string;
  authorId: string;
  type: PostType;
  createdAt?: string;
  timeLabel?: string;
  title?: string;
  text: string;
  tags?: string[];
  media?: PostMedia;
  highlight?: PostHighlight;
  stats: PostStats;
  comments?: PostComment[];
  url: string;
}

/**
 * Memoria de lectura portable. `read` guarda la fecha ISO en la que se abrió
 * cada post; `saved` son los ids guardados. El archivo se lee como semilla la
 * primera vez y se puede exportar/importar desde la app.
 */
export interface MemoryFile {
  version: number;
  updatedAt?: string;
  read: Record<string, string>;
  saved: string[];
  lastVisit?: string;
}

export interface DataBundle {
  /** Todos los autores de `authors.json`; la app aplica encima la lista local. */
  authors: Author[];
  /** Todos los posts de `posts.json`; se filtran según la lista blanca efectiva. */
  posts: Post[];
  /** Semilla de `public/data/memory.json`, si existe. */
  memory: MemoryFile | null;
}
