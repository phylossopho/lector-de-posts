import { useEffect, useState } from 'react';
import { Icon } from '../../components/Icon';
import { embedUrlFor, posterCss } from '../../lib/embed';
import type { Post } from '../../lib/types';
import styles from './media.module.css';

interface MediaBlockProps {
  post: Post;
  onOpen: (post: Post) => void;
}

export function MediaBlock({ post, onOpen }: MediaBlockProps) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = embedUrlFor(post, 800);
  const videoUrl = post.media?.videoUrl;
  const caption = post.media?.caption;
  const duration = post.media?.duration;

  useEffect(() => {
    setPlaying(false);
  }, [post.id]);

  if (post.type === 'text') return null;

  if (post.type === 'video') {
    const playable = Boolean(videoUrl || embedUrl);

    if (!playable) {
      return (
        <figure className={styles.media}>
          <a
            className={styles.posterLink}
            href={post.url}
            target="_blank"
            rel="noreferrer"
            aria-label={caption ? `Ver «${caption}» en Facebook` : 'Ver video en Facebook'}
            style={{ background: posterCss(post.media?.poster) }}
          >
            {post.media?.posterImage && (
              <img className={styles.posterImg} src={post.media.posterImage} alt="" loading="lazy" />
            )}
            <span className={styles.badge}>Video</span>
            <span className={styles.play}>
              <Icon name="play" size={26} filled />
            </span>
            <span className={styles.posterFooter}>
              <span className={styles.caption}>{caption ?? 'Ver video en Facebook'}</span>
              <span className={styles.posterHint}>
                Se abre en Facebook
                <Icon name="external" size={12} />
              </span>
            </span>
            {duration && <span className={styles.duration}>{duration}</span>}
          </a>
        </figure>
      );
    }

    return (
      <figure className={styles.media}>
        <div className={styles.embed}>
          {playing ? (
            videoUrl ? (
              <video
                className={styles.video}
                src={videoUrl}
                poster={post.media?.posterImage}
                controls
                autoPlay
                playsInline
              >
                Tu navegador no puede reproducir este video.
              </video>
            ) : (
              <iframe
                src={embedUrlFor(post, 800, true) ?? undefined}
                title={caption ?? `Video de ${post.authorId}`}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            )
          ) : (
            <button
              type="button"
              className={styles.posterButton}
              onClick={() => setPlaying(true)}
              aria-label={caption ? `Reproducir «${caption}»` : 'Reproducir video'}
              style={{ background: posterCss(post.media?.poster) }}
            >
              {post.media?.posterImage && (
                <img
                  className={styles.posterImg}
                  src={post.media.posterImage}
                  alt=""
                  loading="lazy"
                />
              )}
              <span className={styles.badge}>Video</span>
              <span className={styles.play}>
                <Icon name="play" size={26} filled />
              </span>
              <span className={styles.posterFooter}>
                <span className={styles.caption}>{caption ?? 'Video'}</span>
                <span className={styles.posterHint}>
                  <Icon name="play" size={11} filled />
                  Pulsa para reproducir aquí
                </span>
              </span>
              {duration && <span className={styles.duration}>{duration}</span>}
            </button>
          )}

          <button
            type="button"
            className={styles.expand}
            onClick={() => onOpen(post)}
            aria-label="Ver video a pantalla completa"
            title="Pantalla completa"
          >
            <Icon name="expand" size={16} />
          </button>
        </div>
      </figure>
    );
  }

  if (!post.media?.imageUrl) return null;

  return (
    <figure className={styles.media}>
      <button
        type="button"
        className={styles.imageWrap}
        onClick={() => onOpen(post)}
        aria-label="Ver imagen a pantalla completa"
      >
        <img
          className={styles.image}
          src={post.media.imageUrl}
          alt={post.media.caption ?? post.title ?? 'Imagen del post'}
          loading="lazy"
        />
        <span className={styles.expand}>
          <Icon name="expand" size={16} />
        </span>
        {post.media.caption && (
          <span className={styles.imageFooter}>
            <span className={styles.caption}>{post.media.caption}</span>
            <span className={styles.posterHint}>Pulsa para ampliar</span>
          </span>
        )}
      </button>
    </figure>
  );
}
