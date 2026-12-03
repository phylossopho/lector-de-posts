import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { TYPE_LABEL } from '../../lib/format';
import { embedUrlFor, posterCss } from '../../lib/embed';
import type { Post } from '../../lib/types';
import styles from './media.module.css';

interface MediaModalProps {
  post: Post;
  authorName: string;
  onClose: () => void;
}

export function MediaModal({ post, authorName, onClose }: MediaModalProps) {
  const embedUrl = embedUrlFor(post, 1000, true);
  const caption = post.media?.caption;

  return (
    <Dialog onClose={onClose} label="Vista completa del contenido" full>
      <div className={styles.shell}>
        <header className={styles.bar}>
          <div className={styles.barText}>
            <span className={styles.eyebrow}>
              {TYPE_LABEL[post.type]} · {authorName}
            </span>
            <span className={styles.barTitle}>{post.title ?? caption ?? 'Publicación'}</span>
          </div>
          <div className={styles.barActions}>
            <a
              className={styles.fbLink}
              href={post.url}
              target="_blank"
              rel="noreferrer"
              title="Abrir en Facebook"
            >
              <Icon name="external" size={14} />
              <span>Abrir en Facebook</span>
            </a>
            <IconButton
              label="Cerrar vista completa"
              variant="ghost"
              onClick={onClose}
              className={styles.close}
            >
              <Icon name="close" size={18} />
            </IconButton>
          </div>
        </header>

        <div className={styles.viewer}>
          {post.type === 'image' && post.media?.imageUrl ? (
            <img
              className={styles.fullImage}
              src={post.media.imageUrl}
              alt={caption ?? post.title ?? 'Imagen del post'}
            />
          ) : post.media?.videoUrl ? (
            <video
              className={styles.fullVideo}
              src={post.media.videoUrl}
              poster={post.media.posterImage}
              controls
              autoPlay
              playsInline
            >
              Tu navegador no puede reproducir este video.
            </video>
          ) : embedUrl ? (
            <div className={styles.fullEmbed}>
              <iframe
                src={embedUrl}
                title={caption ?? `Video de ${authorName}`}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
            <a
              className={styles.videoFallback}
              href={post.url}
              target="_blank"
              rel="noreferrer"
              style={{ background: posterCss(post.media?.poster) }}
            >
              {post.media?.posterImage && (
                <img className={styles.posterImg} src={post.media.posterImage} alt="" />
              )}
              <span className={styles.fallbackPlay}>
                <Icon name="play" size={28} filled />
              </span>
              <span className={styles.fallbackText}>
                Este video no tiene reproductor embebido. Se abre en Facebook.
              </span>
            </a>
          )}
        </div>

        {(caption || post.type === 'image') && (
          <footer className={styles.captionBar}>
            <span>{caption ?? post.title}</span>
            <span className={styles.captionHint}>Pulsa Esc o el fondo para cerrar</span>
          </footer>
        )}
      </div>
    </Dialog>
  );
}
