import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { formatCompact, formatNumber, paragraphs, relativeTime } from '../../lib/format';
import type { Author, Post } from '../../lib/types';
import { MediaBlock } from '../media/MediaBlock';
import styles from './detail.module.css';

interface PostDetailProps {
  post: Post | null;
  author: Author | null;
  saved: boolean;
  read: boolean;
  onToggleSave: (id: string) => void;
  onToggleRead: (id: string) => void;
  onOpenMedia: (post: Post) => void;
  onCopyLink: (url: string) => void;
  onShowAll: () => void;
  onBack: () => void;
}

function tagLabel(tag: string): string {
  return tag.startsWith('#') ? tag : `#${tag}`;
}

export function PostDetail({
  post,
  author,
  saved,
  read,
  onToggleSave,
  onToggleRead,
  onOpenMedia,
  onCopyLink,
  onShowAll,
  onBack,
}: PostDetailProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [post?.id]);

  useEffect(() => {
    setMenuOpen(false);
  }, [post?.id]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!menuWrapRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  if (!post || !author) {
    return (
      <main className={styles.detail} aria-label="Detalle del post">
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>
            <Icon name="grid" size={22} />
          </span>
          <h2 className={styles.emptyTitle}>Elige un post</h2>
          <p className={styles.emptyText}>
            Selecciona una publicación de la lista para leerla aquí, sin salir de esta ventana.
          </p>
        </div>
      </main>
    );
  }

  const time = relativeTime(post.createdAt, post.timeLabel);
  const body = paragraphs(post.text);
  const commentCount = post.stats.comments;
  const profileUrl =
    author.url ?? `https://www.facebook.com/search/top/?q=${encodeURIComponent(author.name)}`;

  return (
    <main className={styles.detail} aria-label="Detalle del post">
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <IconButton label="Volver a la lista" className={styles.back} onClick={onBack}>
            <Icon name="chevronLeft" size={16} />
          </IconButton>
          <nav className={styles.crumbs} aria-label="Ruta de navegación">
            <button type="button" className={styles.crumbLink} onClick={onShowAll}>
              Posts
            </button>
            <span className={styles.crumbSep}>/</span>
            <span className={styles.crumbCurrent}>{author.name}</span>
          </nav>
        </div>

        <div className={styles.topActions}>
          <span className={styles.readonlyChip} title="La app no publica ni modifica nada">
            <Icon name="lock" size={12} />
            Solo lectura
          </span>

          <IconButton
            label={saved ? 'Quitar de guardados' : 'Guardar post'}
            active={saved}
            onClick={() => onToggleSave(post.id)}
          >
            <Icon name="bookmark" size={16} filled={saved} />
          </IconButton>

          <div className={styles.menuWrap} ref={menuWrapRef}>
            <IconButton
              label="Más opciones"
              active={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
            >
              <Icon name="more" size={16} />
            </IconButton>
            {menuOpen && (
              <div className={styles.menu} role="menu" aria-label="Más opciones">
                <button
                  type="button"
                  role="menuitem"
                  className={styles.menuItem}
                  onClick={() => {
                    onToggleRead(post.id);
                    setMenuOpen(false);
                  }}
                >
                  <Icon name={read ? 'circle' : 'check'} size={15} />
                  {read ? 'Marcar como no leído' : 'Marcar como leído'}
                </button>
                <div className={styles.menuDivider} />
                <button
                  type="button"
                  role="menuitem"
                  className={styles.menuItem}
                  onClick={() => {
                    onCopyLink(post.url);
                    setMenuOpen(false);
                  }}
                >
                  <Icon name="copy" size={15} />
                  Copiar enlace
                </button>
                <a
                  role="menuitem"
                  className={styles.menuItem}
                  href={post.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="external" size={15} />
                  Abrir publicación
                </a>
              </div>
            )}
          </div>

          <a className={styles.openFb} href={post.url} target="_blank" rel="noreferrer">
            <Icon name="external" size={14} />
            <span>Abrir en Facebook</span>
          </a>
        </div>
      </header>

      <div className={styles.scroll} ref={scrollRef}>
        <div className={styles.content}>
          <header className={styles.authorRow}>
            <Avatar
              name={author.name}
              initials={author.initials}
              color={author.color}
              size={48}
            />
            <div className={styles.authorText}>
              <div className={styles.nameLine}>
                <span className={styles.authorName}>{author.name}</span>
                {author.verified && (
                  <svg
                    className={styles.verified}
                    viewBox="0 0 24 24"
                    width="17"
                    height="17"
                    aria-label="Cuenta verificada"
                    role="img"
                  >
                    <circle cx="12" cy="12" r="11" fill="var(--accent)" />
                    <path
                      d="M7 12.4l3.1 3.1L17.2 8.4"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
              <span className={styles.authorMeta}>
                {time}
                {time ? ' · ' : ''}
                Público
                <span className={read ? styles.readState : styles.unreadState}>
                  {' · '}
                  {read ? 'Leído' : 'Sin leer'}
                </span>
              </span>
            </div>
            <a
              className={styles.profileBtn}
              href={profileUrl}
              target="_blank"
              rel="noreferrer"
              title={author.url ? 'Abrir perfil en Facebook' : 'Buscar este autor en Facebook'}
            >
              Ver perfil
            </a>
          </header>

          {post.title && <h1 className={styles.title}>{post.title}</h1>}

          <div className={styles.body}>
            {body.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {post.highlight && (
            <aside className={styles.highlight}>
              <span className={styles.highlightLabel}>{post.highlight.label}</span>
              <p className={styles.highlightText}>{post.highlight.text}</p>
            </aside>
          )}

          {post.tags && post.tags.length > 0 && (
            <div className={styles.tags}>
              {post.tags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tagLabel(tag)}
                </span>
              ))}
            </div>
          )}

          <MediaBlock post={post} onOpen={onOpenMedia} />

          <div className={styles.engagement}>
            <span className={styles.reactions}>
              <Icon name="heart" size={15} filled className={styles.reactionIcon} />
              {formatCompact(post.stats.likes)}
            </span>
            <span className={styles.engagementMeta}>
              {formatNumber(commentCount)} comentarios · {formatNumber(post.stats.shares)} veces
              compartido
            </span>
          </div>

          <div className={styles.actionsRow}>
            <a
              className={styles.action}
              href={post.url}
              target="_blank"
              rel="noreferrer"
              title="Se abre en Facebook para interactuar"
            >
              <Icon name="heart" size={18} />
              <span>Me gusta</span>
            </a>
            <a
              className={styles.action}
              href={post.url}
              target="_blank"
              rel="noreferrer"
              title="Se abre en Facebook para interactuar"
            >
              <Icon name="comment" size={18} />
              <span>Comentar</span>
            </a>
            <a
              className={styles.action}
              href={post.url}
              target="_blank"
              rel="noreferrer"
              title="Se abre en Facebook para interactuar"
            >
              <Icon name="share" size={18} />
              <span>Compartir</span>
            </a>
          </div>

          {post.comments && post.comments.length > 0 && (
            <ul className={styles.comments}>
              {post.comments.map((comment) => (
                <li key={comment.id} className={styles.comment}>
                  <Avatar
                    name={comment.author}
                    initials={comment.initials}
                    color={comment.color}
                    size={32}
                  />
                  <div className={styles.commentBody}>
                    <div className={styles.commentHead}>
                      <span className={styles.commentAuthor}>{comment.author}</span>
                      {comment.timeLabel && (
                        <span className={styles.commentTime}>{comment.timeLabel}</span>
                      )}
                    </div>
                    <p className={styles.commentText}>{comment.text}</p>
                    <span className={styles.commentActions}>Me gusta · Responder</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {commentCount > 0 && (
            <a
              className={styles.allComments}
              href={post.url}
              target="_blank"
              rel="noreferrer"
            >
              Ver los {formatNumber(commentCount)} comentarios en Facebook
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
