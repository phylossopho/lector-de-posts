import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { formatNumber } from '../../lib/format';
import type {
  Author,
  DateFilter,
  Post,
  ReadFilter,
  ScopeCounts,
  SortOrder,
  ViewFilter,
} from '../../lib/types';
import { PostCard } from './PostCard';
import styles from './posts.module.css';

interface PostListProps {
  posts: Post[];
  total: number;
  authorById: Map<string, Author>;
  authorId: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  view: ViewFilter;
  onView: (view: ViewFilter) => void;
  readFilter: ReadFilter;
  onReadFilter: (filter: ReadFilter) => void;
  dateFilter: DateFilter;
  onDateFilter: (filter: DateFilter) => void;
  counts: ScopeCounts;
  query: string;
  onQuery: (query: string) => void;
  sort: SortOrder;
  onSort: (sort: SortOrder) => void;
  onClearFilters: () => void;
  savedIds: Set<string>;
  readIds: Set<string>;
  hasMore: boolean;
  onLoadMore: () => void;
  sidebarOpen: boolean;
  onShowSidebar: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const TABS: Array<{ key: ViewFilter; label: string }> = [
  { key: 'all', label: 'Todos' },
  { key: 'video', label: 'Video' },
  { key: 'image', label: 'Imagen' },
  { key: 'text', label: 'Texto' },
  { key: 'saved', label: 'Guardados' },
];

const READ_OPTIONS: Array<{ key: ReadFilter; label: string; title: string }> = [
  { key: 'unread', label: 'Sin leer', title: 'Mostrar solo los posts sin leer' },
  { key: 'all', label: 'Todos', title: 'Mostrar todos los posts' },
  { key: 'read', label: 'Leídos', title: 'Mostrar solo los posts leídos' },
];

const DATE_OPTIONS: Array<{ key: DateFilter; label: string; title: string }> = [
  { key: 'week', label: '7 días', title: 'Publicados en los últimos 7 días' },
  { key: 'month', label: '30 días', title: 'Publicados en los últimos 30 días' },
  { key: 'all', label: 'Todo', title: 'Sin límite de fecha' },
];

export function PostList({
  posts,
  total,
  authorById,
  authorId,
  selectedId,
  onSelect,
  view,
  onView,
  readFilter,
  onReadFilter,
  dateFilter,
  onDateFilter,
  counts,
  query,
  onQuery,
  sort,
  onSort,
  onClearFilters,
  savedIds,
  readIds,
  hasMore,
  onLoadMore,
  sidebarOpen,
  onShowSidebar,
  theme,
  onToggleTheme,
}: PostListProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const filterWrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [view, query, sort, authorId, readFilter, dateFilter]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        if (query) onQuery('');
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, query, onQuery]);

  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!filterWrapRef.current?.contains(event.target as Node)) setFilterOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [filterOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    if (query) onQuery('');
  };

  const clearAll = () => {
    setFilterOpen(false);
    setSearchOpen(false);
    onClearFilters();
  };

  const hasFilters =
    view !== 'all' ||
    authorId !== null ||
    query.trim() !== '' ||
    sort !== 'recent' ||
    readFilter !== 'unread' ||
    dateFilter !== 'week';

  const readCountFor = (key: ReadFilter) =>
    key === 'unread' ? counts.unread : key === 'read' ? counts.read : counts.total;

  const dateCountFor = (key: DateFilter) =>
    key === 'week' ? counts.week : key === 'month' ? counts.month : counts.total;

  let emptyIcon: IconName = hasFilters ? 'search' : 'text';
  let emptyTitle = 'No hay posts que mostrar';
  let emptyText = hasFilters
    ? 'Prueba con otro autor, tipo o búsqueda.'
    : 'Añade posts en public/data/posts.json y recarga los datos.';
  let emptyActions: Array<{ label: string; onClick: () => void }> = hasFilters
    ? [{ label: 'Limpiar filtros', onClick: clearAll }]
    : [];

  if (readFilter === 'unread' && counts.total > 0) {
    if (counts.unread === 0) {
      emptyIcon = 'check';
      emptyTitle = 'Todo al día';
      emptyText = 'No tienes posts sin leer en esta selección.';
      emptyActions = [
        { label: 'Ver leídos', onClick: () => onReadFilter('read') },
        { label: 'Ver todos', onClick: () => onReadFilter('all') },
      ];
    } else if (
      dateFilter !== 'all' &&
      (dateFilter === 'week' ? counts.weekUnread : counts.monthUnread) === 0
    ) {
      emptyIcon = 'clock';
      emptyTitle =
        dateFilter === 'week' ? 'Sin novedades sin leer esta semana' : 'Sin novedades sin leer este mes';
      emptyText = 'Tienes posts sin leer, pero son más antiguos que este periodo.';
      emptyActions = [
        {
          label: dateFilter === 'week' ? 'Ampliar a 30 días' : 'Ver todo el historial',
          onClick: () => onDateFilter(dateFilter === 'week' ? 'month' : 'all'),
        },
        { label: 'Ver todos', onClick: () => onReadFilter('all') },
      ];
    }
  } else if (readFilter === 'read' && counts.total > 0) {
    if (counts.read === 0) {
      emptyIcon = 'bookmark';
      emptyTitle = 'Aún no has leído nada';
      emptyText = 'Abre un post o marca uno como leído para empezar tu historial.';
      emptyActions = [{ label: 'Ver sin leer', onClick: () => onReadFilter('unread') }];
    } else if (
      dateFilter !== 'all' &&
      (dateFilter === 'week' ? counts.weekRead : counts.monthRead) === 0
    ) {
      emptyIcon = 'clock';
      emptyTitle = 'Sin lecturas en este periodo';
      emptyText = 'Has leído posts, pero no dentro de estas fechas.';
      emptyActions = [
        {
          label: dateFilter === 'week' ? 'Ampliar a 30 días' : 'Ver todo el historial',
          onClick: () => onDateFilter(dateFilter === 'week' ? 'month' : 'all'),
        },
      ];
    }
  } else if (
    readFilter === 'all' &&
    dateFilter !== 'all' &&
    counts.total > 0 &&
    (dateFilter === 'week' ? counts.week : counts.month) === 0
  ) {
    emptyIcon = 'clock';
    emptyTitle = dateFilter === 'week' ? 'Sin novedades esta semana' : 'Sin novedades este mes';
    emptyText = 'No hay posts publicados en este periodo. Prueba con un rango mayor.';
    emptyActions = [
      {
        label: dateFilter === 'week' ? 'Ampliar a 30 días' : 'Ver todo el historial',
        onClick: () => onDateFilter(dateFilter === 'week' ? 'month' : 'all'),
      },
    ];
  }

  return (
    <section className={styles.list} aria-label="Lista de posts">
      <div className={styles.header}>
        <div className={styles.titleRow}>
          {!sidebarOpen && (
            <IconButton label="Mostrar panel" onClick={onShowSidebar}>
              <Icon name="chevronRight" size={16} />
            </IconButton>
          )}

          {searchOpen ? (
            <div className={styles.searchField}>
              <Icon name="search" size={16} className={styles.searchIcon} />
              <input
                ref={searchRef}
                type="search"
                value={query}
                placeholder="Buscar en posts y autores…"
                aria-label="Buscar posts"
                onChange={(event) => onQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') closeSearch();
                }}
              />
              <button
                type="button"
                className={styles.clearSearch}
                onClick={closeSearch}
                aria-label="Cerrar búsqueda"
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          ) : (
            <>
              <h1 className={styles.title}>Posts</h1>
              <span className={styles.count}>{formatNumber(total)}</span>
            </>
          )}

          <div className={styles.actions}>
            <IconButton
              label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              onClick={onToggleTheme}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
            </IconButton>

            <IconButton
              label={searchOpen ? 'Cerrar búsqueda' : 'Buscar'}
              active={searchOpen}
              onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
            >
              <Icon name="search" size={16} />
            </IconButton>

            <div className={styles.filterWrap} ref={filterWrapRef}>
              <IconButton
                label="Filtros y orden"
                active={filterOpen || sort !== 'recent'}
                onClick={() => setFilterOpen((open) => !open)}
                aria-expanded={filterOpen}
              >
                <Icon name="sliders" size={16} />
              </IconButton>

              {filterOpen && (
                <div className={styles.popover} role="dialog" aria-label="Filtros y orden">
                  <span className={styles.popoverLabel}>Ordenar por</span>
                  <div className={styles.segmented}>
                    <button
                      type="button"
                      className={sort === 'recent' ? styles.segActive : undefined}
                      onClick={() => onSort('recent')}
                    >
                      Recientes
                    </button>
                    <button
                      type="button"
                      className={sort === 'oldest' ? styles.segActive : undefined}
                      onClick={() => onSort('oldest')}
                    >
                      Antiguos
                    </button>
                  </div>
                  <div className={styles.popoverDivider} />
                  <button type="button" className={styles.clearBtn} onClick={clearAll}>
                    <Icon name="refresh" size={14} />
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={styles.scopeBar} aria-label="Filtros de lectura y fecha">
          <div className={styles.scopeGroup} role="group" aria-label="Estado de lectura">
            {READ_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={[styles.scopeBtn, readFilter === option.key ? styles.scopeActive : '']
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={readFilter === option.key}
                title={option.title}
                onClick={() => onReadFilter(option.key)}
              >
                {option.label}
                <span className={styles.scopeCount}>{formatNumber(readCountFor(option.key))}</span>
              </button>
            ))}
          </div>

          <div className={styles.scopeGroup} role="group" aria-label="Periodo">
            {DATE_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={[styles.scopeBtn, dateFilter === option.key ? styles.scopeActive : '']
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={dateFilter === option.key}
                title={option.title}
                onClick={() => onDateFilter(option.key)}
              >
                {option.label}
                <span className={styles.scopeCount}>{formatNumber(dateCountFor(option.key))}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Filtrar por tipo de contenido">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={view === tab.key}
              className={[styles.tab, view === tab.key ? styles.tabActive : '']
                .filter(Boolean)
                .join(' ')}
              onClick={() => onView(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.scroll} ref={scrollRef}>
        {posts.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <Icon name={emptyIcon} size={20} />
            </span>
            <span className={styles.emptyTitle}>{emptyTitle}</span>
            <span className={styles.emptyText}>{emptyText}</span>
            {emptyActions.length > 0 && (
              <div className={styles.emptyActions}>
                {emptyActions.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    className={styles.emptyBtn}
                    onClick={action.onClick}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className={styles.cards}>
              {posts.map((post) => {
                const author = authorById.get(post.authorId);
                if (!author) return null;
                return (
                  <PostCard
                    key={post.id}
                    post={post}
                    author={author}
                    selected={post.id === selectedId}
                    unread={!readIds.has(post.id)}
                    saved={savedIds.has(post.id)}
                    onSelect={onSelect}
                  />
                );
              })}
            </div>
            {hasMore && (
              <button type="button" className={styles.loadMore} onClick={onLoadMore}>
                Cargar más posts
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
