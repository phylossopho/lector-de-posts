import { Avatar } from '../../components/Avatar';
import { Icon, type IconName } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { formatNumber } from '../../lib/format';
import type { Author, PostType, ViewFilter } from '../../lib/types';
import styles from './sidebar.module.css';

interface SidebarProps {
  authors: Author[];
  authorCounts: Map<string, number>;
  unreadByAuthor: Map<string, number>;
  typeCounts: Record<PostType, number>;
  savedCount: number;
  totalPosts: number;
  unread: number;
  readCount: number;
  weekCount: number;
  view: ViewFilter;
  authorId: string | null;
  onView: (view: ViewFilter) => void;
  onAuthor: (id: string | null) => void;
  onReset: () => void;
  onCollapse: () => void;
  onReload: () => void;
  onAbout: () => void;
  onMemory: () => void;
  onManageAuthors: () => void;
  reloading: boolean;
}

const TYPE_ROWS: Array<{
  key: 'video' | 'image' | 'text' | 'saved';
  label: string;
  icon: IconName;
  filled?: boolean;
}> = [
  { key: 'video', label: 'Video', icon: 'play', filled: true },
  { key: 'image', label: 'Imagen', icon: 'image' },
  { key: 'text', label: 'Texto', icon: 'text' },
  { key: 'saved', label: 'Guardados', icon: 'bookmark' },
];

export function Sidebar({
  authors,
  authorCounts,
  unreadByAuthor,
  typeCounts,
  savedCount,
  totalPosts,
  unread,
  readCount,
  weekCount,
  view,
  authorId,
  onView,
  onAuthor,
  onReset,
  onCollapse,
  onReload,
  onAbout,
  onMemory,
  onManageAuthors,
  reloading,
}: SidebarProps) {
  const countFor = (key: (typeof TYPE_ROWS)[number]['key']) =>
    key === 'saved' ? savedCount : typeCounts[key];

  return (
    <aside className={styles.sidebar} aria-label="Panel de estadísticas y autores">
      <header className={styles.brand}>
        <span className={styles.logo} aria-hidden="true">
          f
        </span>
        <div className={styles.brandText}>
          <span className={styles.brandName}>Post Reader</span>
          <span className={styles.brandSub}>Solo lectura</span>
        </div>
        <IconButton label="Ocultar panel" variant="soft" size={24} onClick={onCollapse}>
          <Icon name="chevronLeft" size={16} />
        </IconButton>
      </header>

      <section className={styles.total} aria-label="Resumen de posts">
        <span className={styles.totalLabel}>Posts totales</span>
        <span className={styles.totalNumber}>{formatNumber(totalPosts)}</span>
        <div className={styles.totalMeta}>
          <span className={styles.dot} />
          <span>
            {unread > 0 ? `${formatNumber(unread)} sin leer` : 'todo leído'} ·{' '}
            {formatNumber(readCount)} leídos
          </span>
        </div>
        <div className={styles.totalSub}>
          {authors.length} {authors.length === 1 ? 'autor' : 'autores'} ·{' '}
          {formatNumber(weekCount)} publicados esta semana
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionLabel}>Autores</h2>
          <div className={styles.sectionActions}>
            <button type="button" className={styles.link} onClick={onReset}>
              Ver todos
            </button>
            <button
              type="button"
              className={styles.manage}
              onClick={onManageAuthors}
              title="Añadir o quitar autores de la lista blanca"
            >
              <Icon name="users" size={12} />
              Gestionar
            </button>
          </div>
        </div>
        <ul className={styles.authors}>
          {authors.map((author) => {
            const active = authorId === author.id;
            const authorUnread = unreadByAuthor.get(author.id) ?? 0;
            return (
              <li key={author.id}>
                <button
                  type="button"
                  className={[styles.authorRow, active ? styles.activeRow : '']
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onAuthor(active ? null : author.id)}
                  aria-pressed={active}
                  title={`Filtrar por ${author.name}`}
                >
                  <Avatar
                    name={author.name}
                    initials={author.initials}
                    color={author.color}
                    size={32}
                  />
                  <span className={styles.authorInfo}>
                    <span className={styles.authorName}>{author.name}</span>
                    <span className={styles.authorCount}>
                      {formatNumber(authorCounts.get(author.id) ?? 0)} posts
                    </span>
                  </span>
                  {authorUnread > 0 && (
                    <span className={styles.authorBadge} title={`${authorUnread} sin leer`}>
                      {formatNumber(authorUnread)}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionLabel}>Tipo de contenido</h2>
        <ul className={styles.types}>
          {TYPE_ROWS.map((row) => {
            const active = view === row.key;
            return (
              <li key={row.key}>
                <button
                  type="button"
                  className={[styles.typeRow, active ? styles.activeType : '']
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onView(active ? 'all' : row.key)}
                  aria-pressed={active}
                >
                  <span className={[styles.typeIcon, styles[row.key]].join(' ')}>
                    <Icon name={row.icon} size={16} filled={row.filled} />
                  </span>
                  <span className={styles.typeName}>{row.label}</span>
                  <span className={styles.typeCount}>{formatNumber(countFor(row.key))}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className={styles.spacer} />

      <section className={styles.source} aria-label="Fuente de datos">
        <span className={styles.sourceLogo} aria-hidden="true">
          f
        </span>
        <div className={styles.sourceText}>
          <span className={styles.sourceTitle}>Fuente: Facebook</span>
          <span className={styles.sourceSub}>Solo lectura · sin token</span>
          <span className={styles.status}>
            <span className={styles.dot} />
            Lista blanca activa
          </span>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>
          Memoria local · {authors.length} {authors.length === 1 ? 'autor' : 'autores'}
        </span>
        <div className={styles.footerActions}>
          <IconButton label="Memoria de lectura" variant="ghost" size={24} onClick={onMemory}>
            <Icon name="database" size={15} />
          </IconButton>
          <IconButton
            label="Recargar datos"
            variant="ghost"
            size={24}
            onClick={onReload}
            disabled={reloading}
          >
            <Icon name="refresh" size={15} className={reloading ? styles.spinning : undefined} />
          </IconButton>
          <IconButton label="Cómo mantener los datos" variant="ghost" size={24} onClick={onAbout}>
            <Icon name="info" size={15} />
          </IconButton>
        </div>
      </footer>
    </aside>
  );
}
