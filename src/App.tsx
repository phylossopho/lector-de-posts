import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './components/Icon';
import { AboutDialog } from './features/about/AboutDialog';
import { AuthorsDialog } from './features/authors/AuthorsDialog';
import { PostDetail } from './features/detail/PostDetail';
import { MediaModal } from './features/media/MediaModal';
import { MemoryDialog } from './features/memory/MemoryDialog';
import { PostList } from './features/posts/PostList';
import { Sidebar } from './features/sidebar/Sidebar';
import { useTheme } from './hooks/useTheme';
import {
  effectiveAuthors,
  overridesFromList,
  sameAuthor,
  type AuthorOverrides,
} from './lib/authors';
import { copyText } from './lib/clipboard';
import { loadData } from './lib/data';
import { withinDays } from './lib/format';
import {
  DEFAULT_SCOPE,
  hasStored,
  readStored,
  readStoredArray,
  readStoredAuthorOverrides,
  readStoredReadMap,
  readStoredScope,
  STORAGE_KEYS,
  writeStored,
  type StoredScope,
} from './lib/storage';
import type {
  Author,
  DataBundle,
  DateFilter,
  MemoryFile,
  Post,
  PostType,
  ReadFilter,
  ScopeCounts,
  SortOrder,
  ViewFilter,
} from './lib/types';
import styles from './app.module.css';

const PAGE_SIZE = 20;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export default function App() {
  const { theme, toggleTheme } = useTheme();

  const [bundle, setBundle] = useState<DataBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(() =>
    readStored<boolean>(STORAGE_KEYS.sidebar, window.innerWidth > 1180),
  );
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    readStored<string | null>(STORAGE_KEYS.selected, null),
  );
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(readStoredArray(STORAGE_KEYS.saved)),
  );
  const [readMap, setReadMap] = useState<Record<string, string>>(() => readStoredReadMap());
  const [scope, setScope] = useState<StoredScope>(readStoredScope);
  const { read: readFilter, date: dateFilter, sort } = scope;

  const [view, setView] = useState<ViewFilter>('all');
  const [authorId, setAuthorId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [keepVisibleId, setKeepVisibleId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [mediaPost, setMediaPost] = useState<Post | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [authorsOpen, setAuthorsOpen] = useState(false);
  const [mobileList, setMobileList] = useState(false);

  const [authorOverrides, setAuthorOverrides] = useState<AuthorOverrides>(
    readStoredAuthorOverrides,
  );

  const [lastVisit, setLastVisit] = useState<string | null>(() =>
    readStored<string | null>(STORAGE_KEYS.lastVisit, null),
  );
  const visitStarted = useRef(false);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current !== undefined) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current !== undefined) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const load = useCallback(
    async (initial: boolean) => {
      if (initial) setLoading(true);
      else setReloading(true);
      try {
        const data = await loadData();
        setBundle(data);
        setError(null);

        if (initial) {
          // La memoria local manda. El archivo solo actúa como semilla la
          // primera vez, cuando todavía no hay historial en el navegador.
          if (!hasStored(STORAGE_KEYS.read) && data.memory) setReadMap(data.memory.read);
          if (!hasStored(STORAGE_KEYS.saved) && data.memory) {
            setSavedIds(new Set(data.memory.saved));
          }
          if (!hasStored(STORAGE_KEYS.lastVisit) && data.memory?.lastVisit) {
            setLastVisit(data.memory.lastVisit);
          }
        } else {
          notify('Datos actualizados');
        }
      } catch (cause) {
        const message =
          cause instanceof Error ? cause.message : 'No se pudieron cargar los datos.';
        if (initial) setError(message);
        else notify(message);
      } finally {
        setLoading(false);
        setReloading(false);
      }
    },
    [notify],
  );

  useEffect(() => {
    void load(true);
  }, [load]);

  useEffect(() => {
    writeStored(STORAGE_KEYS.sidebar, sidebarOpen);
  }, [sidebarOpen]);

  useEffect(() => {
    if (!bundle) return;
    writeStored(STORAGE_KEYS.saved, [...savedIds]);
  }, [bundle, savedIds]);

  useEffect(() => {
    if (!bundle) return;
    writeStored(STORAGE_KEYS.read, readMap);
  }, [bundle, readMap]);

  useEffect(() => {
    if (!bundle) return;
    writeStored(STORAGE_KEYS.selected, selectedId);
  }, [bundle, selectedId]);

  useEffect(() => {
    writeStored(STORAGE_KEYS.scope, scope);
  }, [scope]);

  useEffect(() => {
    if (!bundle || visitStarted.current) return;
    visitStarted.current = true;
    writeStored(STORAGE_KEYS.lastVisit, new Date().toISOString());
  }, [bundle]);

  useEffect(() => {
    if (!bundle) return;
    writeStored(STORAGE_KEYS.authors, authorOverrides);
  }, [bundle, authorOverrides]);

  const authors = useMemo(
    () => effectiveAuthors(bundle?.authors ?? [], authorOverrides),
    [bundle, authorOverrides],
  );

  const allowedAuthorIds = useMemo(
    () => new Set(authors.map((author) => author.id)),
    [authors],
  );

  const posts = useMemo(
    () => (bundle?.posts ?? []).filter((post) => allowedAuthorIds.has(post.authorId)),
    [bundle, allowedAuthorIds],
  );

  const authorById = useMemo(
    () => new Map(authors.map((author) => [author.id, author])),
    [authors],
  );

  const authorCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      counts.set(post.authorId, (counts.get(post.authorId) ?? 0) + 1);
    }
    return counts;
  }, [posts]);

  const unreadByAuthor = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      if (!readMap[post.id]) counts.set(post.authorId, (counts.get(post.authorId) ?? 0) + 1);
    }
    return counts;
  }, [posts, readMap]);

  const typeCounts = useMemo(() => {
    const counts: Record<PostType, number> = { video: 0, image: 0, text: 0 };
    for (const post of posts) counts[post.type] += 1;
    return counts;
  }, [posts]);

  const savedCount = useMemo(
    () => posts.filter((post) => savedIds.has(post.id)).length,
    [posts, savedIds],
  );

  const readCount = useMemo(
    () => posts.filter((post) => Boolean(readMap[post.id])).length,
    [posts, readMap],
  );

  const unreadCount = posts.length - readCount;

  const weekCount = useMemo(
    () => posts.filter((post) => withinDays(post.createdAt, 7, now)).length,
    [posts, now],
  );

  const readIds = useMemo(() => new Set(Object.keys(readMap)), [readMap]);

  const basePosts = useMemo(() => {
    const needle = normalize(query.trim());
    const list = posts.filter((post) => {
      if (authorId && post.authorId !== authorId) return false;
      if (view === 'saved' && !savedIds.has(post.id)) return false;
      if (view !== 'all' && view !== 'saved' && post.type !== view) return false;
      if (needle) {
        const author = authorById.get(post.authorId);
        const haystack = normalize(
          [post.title, post.text, post.media?.caption, author?.name, post.tags?.join(' ')]
            .filter(Boolean)
            .join(' '),
        );
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      const timeA = a.createdAt ? Date.parse(a.createdAt) : 0;
      const timeB = b.createdAt ? Date.parse(b.createdAt) : 0;
      return sort === 'recent' ? timeB - timeA : timeA - timeB;
    });
  }, [posts, authorId, view, savedIds, query, authorById, sort]);

  const baseCounts = useMemo<ScopeCounts>(() => {
    let unread = 0;
    let week = 0;
    let month = 0;
    let weekUnread = 0;
    let monthUnread = 0;

    for (const post of basePosts) {
      const isRead = Boolean(readMap[post.id]);
      if (!isRead) unread += 1;

      const inWeek = withinDays(post.createdAt, 7, now);
      const inMonth = withinDays(post.createdAt, 30, now);
      if (inWeek) {
        week += 1;
        if (!isRead) weekUnread += 1;
      }
      if (inMonth) {
        month += 1;
        if (!isRead) monthUnread += 1;
      }
    }

    const total = basePosts.length;
    return {
      total,
      unread,
      read: total - unread,
      week,
      month,
      weekUnread,
      weekRead: week - weekUnread,
      monthUnread,
      monthRead: month - monthUnread,
    };
  }, [basePosts, readMap, now]);

  const visiblePosts = useMemo(() => {
    return basePosts.filter((post) => {
      const isRead = Boolean(readMap[post.id]);
      // El post abierto se mantiene visible aunque el filtro sea el contrario:
      // así no desaparece de la lista justo después de hacer clic.
      const keep = keepVisibleId !== null && post.id === keepVisibleId && post.id === selectedId;

      if (readFilter === 'unread' && isRead && !keep) return false;
      if (readFilter === 'read' && !isRead && !keep) return false;

      if (dateFilter !== 'all') {
        const days = dateFilter === 'week' ? 7 : 30;
        if (!withinDays(post.createdAt, days, now)) return false;
      }

      return true;
    });
  }, [basePosts, readMap, readFilter, dateFilter, keepVisibleId, selectedId, now]);

  const shownPosts = useMemo(() => visiblePosts.slice(0, limit), [visiblePosts, limit]);

  useEffect(() => {
    if (!bundle) return;
    if (selectedId && visiblePosts.some((post) => post.id === selectedId)) return;
    setSelectedId(visiblePosts[0]?.id ?? null);
  }, [bundle, visiblePosts, selectedId]);

  useEffect(() => {
    if (!bundle || !authorId) return;
    if (!authors.some((author) => author.id === authorId)) setAuthorId(null);
  }, [bundle, authors, authorId]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [view, authorId, query, sort, readFilter, dateFilter]);

  const selectedPost = useMemo(
    () => posts.find((post) => post.id === selectedId) ?? null,
    [posts, selectedId],
  );
  const selectedAuthor = selectedPost
    ? authorById.get(selectedPost.authorId) ?? null
    : null;

  const markRead = useCallback((id: string) => {
    setReadMap((previous) => {
      if (previous[id]) return previous;
      return { ...previous, [id]: new Date().toISOString() };
    });
  }, []);

  const toggleRead = useCallback((id: string) => {
    setReadMap((previous) => {
      const next = { ...previous };
      if (next[id]) delete next[id];
      else next[id] = new Date().toISOString();
      return next;
    });
    setKeepVisibleId(id);
  }, []);

  const toggleSave = useCallback((id: string) => {
    setSavedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const copyLink = useCallback(
    async (url: string) => {
      const copied = await copyText(url);
      notify(copied ? 'Enlace copiado' : 'No se pudo copiar el enlace');
    },
    [notify],
  );

  const updateScope = useCallback((patch: Partial<StoredScope>) => {
    setScope((previous) => ({ ...previous, ...patch }));
    setKeepVisibleId(null);
  }, []);

  const clearFilters = useCallback(() => {
    setView('all');
    setAuthorId(null);
    setQuery('');
    setScope(DEFAULT_SCOPE);
    setKeepVisibleId(null);
  }, []);

  const closeSidebarIfNarrow = useCallback(() => {
    if (window.innerWidth <= 1180) setSidebarOpen(false);
  }, []);

  const handleReset = useCallback(() => {
    clearFilters();
    closeSidebarIfNarrow();
  }, [clearFilters, closeSidebarIfNarrow]);

  const showAll = useCallback(() => {
    setView('all');
    setAuthorId(null);
    setQuery('');
    setScope((previous) => ({ ...previous, read: 'all', date: 'all' }));
    setKeepVisibleId(null);
  }, []);

  const handleSelect = useCallback(
    (id: string) => {
      setSelectedId(id);
      setKeepVisibleId(id);
      markRead(id);
      setMobileList(false);
    },
    [markRead],
  );

  const handleView = useCallback(
    (next: ViewFilter) => {
      setView(next);
      setKeepVisibleId(null);
      closeSidebarIfNarrow();
    },
    [closeSidebarIfNarrow],
  );

  const handleAuthor = useCallback(
    (next: string | null) => {
      setAuthorId(next);
      setKeepVisibleId(null);
      closeSidebarIfNarrow();
    },
    [closeSidebarIfNarrow],
  );

  const handleQuery = useCallback((next: string) => {
    setQuery(next);
    setKeepVisibleId(null);
  }, []);

  const handleReadFilter = useCallback(
    (next: ReadFilter) => updateScope({ read: next }),
    [updateScope],
  );

  const handleDateFilter = useCallback(
    (next: DateFilter) => updateScope({ date: next }),
    [updateScope],
  );

  const handleSort = useCallback(
    (next: SortOrder) => updateScope({ sort: next }),
    [updateScope],
  );

  const replaceMemory = useCallback((memory: MemoryFile) => {
    setReadMap(memory.read);
    setSavedIds(new Set(memory.saved));
    setKeepVisibleId(null);
    if (memory.lastVisit) setLastVisit(memory.lastVisit);
  }, []);

  const addAuthor = useCallback(
    (author: Author) => {
      setAuthorOverrides((previous) => {
        const original = bundle?.authors.find((item) => item.id === author.id);
        const removed = previous.removed.filter((id) => id !== author.id);
        const added = previous.added.filter((item) => item.id !== author.id);
        // Si coincide con authors.json, basta con restaurarlo; si no, se guarda
        // como autor añadido (o como versión local de uno existente).
        if (original && sameAuthor(original, author)) return { added, removed };
        return { added: [...added, author], removed };
      });
      setKeepVisibleId(null);
      notify(`Autor «${author.name}» añadido a la lista`);
    },
    [bundle, notify],
  );

  const removeAuthor = useCallback(
    (id: string) => {
      setAuthorOverrides((previous) => {
        const isBase = bundle?.authors.some((author) => author.id === id) ?? false;
        return {
          added: previous.added.filter((author) => author.id !== id),
          removed: isBase ? [...new Set([...previous.removed, id])] : previous.removed,
        };
      });
      if (authorId === id) setAuthorId(null);
      setKeepVisibleId(null);
      notify('Autor retirado de la lista');
    },
    [bundle, authorId, notify],
  );

  const restoreAuthor = useCallback(
    (id: string) => {
      setAuthorOverrides((previous) => ({
        ...previous,
        removed: previous.removed.filter((item) => item !== id),
      }));
      setKeepVisibleId(null);
      notify('Autor restaurado en la lista');
    },
    [notify],
  );

  const replaceAuthorList = useCallback(
    (list: Author[]) => {
      setAuthorOverrides(overridesFromList(bundle?.authors ?? [], list));
      setKeepVisibleId(null);
      notify('Lista de autores actualizada');
    },
    [bundle, notify],
  );

  const resetAuthorList = useCallback(() => {
    setAuthorOverrides({ added: [], removed: [] });
    setKeepVisibleId(null);
    notify('Lista de autores restablecida desde authors.json');
  }, [notify]);

  const markAllRead = useCallback(() => {
    if (posts.length === 0) return;
    const timestamp = new Date().toISOString();
    setReadMap((previous) => {
      const next = { ...previous };
      for (const post of posts) if (!next[post.id]) next[post.id] = timestamp;
      return next;
    });
    setKeepVisibleId(null);
    notify('Todos los posts marcados como leídos');
  }, [posts, notify]);

  const resetMemory = useCallback(() => {
    setReadMap({});
    setSavedIds(new Set());
    setKeepVisibleId(null);
    notify('Memoria reiniciada');
  }, [notify]);

  if (loading) {
    return (
      <div className={styles.screen}>
        <span className={styles.spinner} aria-hidden="true" />
        <h1 className={styles.screenTitle}>Cargando publicaciones…</h1>
        <p className={styles.screenText}>
          Leyendo la lista blanca, los posts y la memoria de lectura.
        </p>
      </div>
    );
  }

  if (error || !bundle) {
    return (
      <div className={styles.screen}>
        <span className={styles.errorIcon}>
          <Icon name="info" size={22} />
        </span>
        <h1 className={styles.screenTitle}>No se pudieron cargar los datos</h1>
        <p className={styles.screenText}>
          {error ??
            'Revisa que public/data/authors.json y public/data/posts.json existan y sean JSON válido.'}
        </p>
        <button type="button" className={styles.retry} onClick={() => void load(true)}>
          Reintentar
        </button>
      </div>
    );
  }

  const mediaAuthor = mediaPost ? authorById.get(mediaPost.authorId) : undefined;
  const showListOnNarrow = mobileList || !selectedPost;

  return (
    <div className={styles.app} data-mobile-list={showListOnNarrow ? 'true' : undefined}>
      {sidebarOpen && (
        <>
          <div className={styles.sidebarSlot}>
            <Sidebar
              authors={authors}
              authorCounts={authorCounts}
              unreadByAuthor={unreadByAuthor}
              typeCounts={typeCounts}
              savedCount={savedCount}
              totalPosts={posts.length}
              unread={unreadCount}
              readCount={readCount}
              weekCount={weekCount}
              view={view}
              authorId={authorId}
              onView={handleView}
              onAuthor={handleAuthor}
              onReset={handleReset}
              onCollapse={() => setSidebarOpen(false)}
              onReload={() => void load(false)}
              onAbout={() => setAboutOpen(true)}
              onMemory={() => setMemoryOpen(true)}
              onManageAuthors={() => {
                setAuthorsOpen(true);
                closeSidebarIfNarrow();
              }}
              reloading={reloading}
            />
          </div>
          <button
            type="button"
            className={styles.backdrop}
            aria-label="Cerrar panel lateral"
            onClick={() => setSidebarOpen(false)}
          />
        </>
      )}

      <div className={styles.listPane}>
        <PostList
          posts={shownPosts}
          total={visiblePosts.length}
          authorById={authorById}
          authorId={authorId}
          selectedId={selectedId}
          onSelect={handleSelect}
          view={view}
          onView={handleView}
          readFilter={readFilter}
          onReadFilter={handleReadFilter}
          dateFilter={dateFilter}
          onDateFilter={handleDateFilter}
          counts={baseCounts}
          query={query}
          onQuery={handleQuery}
          sort={sort}
          onSort={handleSort}
          onClearFilters={clearFilters}
          savedIds={savedIds}
          readIds={readIds}
          hasMore={visiblePosts.length > shownPosts.length}
          onLoadMore={() => setLimit((current) => current + PAGE_SIZE)}
          sidebarOpen={sidebarOpen}
          onShowSidebar={() => setSidebarOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      </div>

      <div className={styles.detailPane}>
        <PostDetail
          post={selectedPost}
          author={selectedAuthor}
          saved={selectedPost ? savedIds.has(selectedPost.id) : false}
          read={selectedPost ? Boolean(readMap[selectedPost.id]) : false}
          onToggleSave={toggleSave}
          onToggleRead={toggleRead}
          onOpenMedia={setMediaPost}
          onCopyLink={(url) => void copyLink(url)}
          onShowAll={showAll}
          onBack={() => setMobileList(true)}
        />
      </div>

      {mediaPost && (
        <MediaModal
          post={mediaPost}
          authorName={mediaAuthor?.name ?? 'Autor'}
          onClose={() => setMediaPost(null)}
        />
      )}

      {aboutOpen && <AboutDialog onClose={() => setAboutOpen(false)} />}

      {memoryOpen && (
        <MemoryDialog
          read={readMap}
          readCount={readCount}
          saved={[...savedIds]}
          totalPosts={posts.length}
          unreadCount={unreadCount}
          weekCount={weekCount}
          lastVisit={lastVisit}
          onReplace={replaceMemory}
          onMarkAllRead={markAllRead}
          onReset={resetMemory}
          onClose={() => setMemoryOpen(false)}
          notify={notify}
        />
      )}

      {authorsOpen && (
        <AuthorsDialog
          baseAuthors={bundle.authors}
          authors={authors}
          posts={bundle.posts}
          overrides={authorOverrides}
          onAdd={addAuthor}
          onRemove={removeAuthor}
          onRestore={restoreAuthor}
          onReplace={replaceAuthorList}
          onReset={resetAuthorList}
          onClose={() => setAuthorsOpen(false)}
          notify={notify}
        />
      )}

      {toast && (
        <div className={styles.toast} role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
