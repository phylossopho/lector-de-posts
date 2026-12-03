import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Icon } from '../../components/Icon';
import { formatCompact, relativeTime, TYPE_LABEL } from '../../lib/format';
import type { Author, Post } from '../../lib/types';
import styles from './posts.module.css';

interface PostCardProps {
  post: Post;
  author: Author;
  selected: boolean;
  unread: boolean;
  saved: boolean;
  onSelect: (id: string) => void;
}

export function PostCard({ post, author, selected, unread, saved, onSelect }: PostCardProps) {
  const time = relativeTime(post.createdAt, post.timeLabel);
  const snippet = post.title ?? post.text;

  return (
    <button
      type="button"
      className={[styles.card, selected ? styles.cardSelected : ''].filter(Boolean).join(' ')}
      onClick={() => onSelect(post.id)}
      aria-current={selected ? 'true' : undefined}
      aria-label={`${author.name}: ${snippet}`}
    >
      <span className={styles.cardTop}>
        <Avatar name={author.name} initials={author.initials} color={author.color} size={36} />
        <span className={styles.cardAuthor}>
          <span className={styles.authorLine}>
            <span className={styles.authorName}>{author.name}</span>
            {unread && <span className={styles.unreadDot} title="Sin leer" />}
          </span>
          <span className={styles.meta}>
            {time}
            {time ? ' · ' : ''}
            {TYPE_LABEL[post.type]}
          </span>
        </span>
        <span className={styles.cardTail}>
          {saved && (
            <Icon
              name="bookmark"
              size={13}
              filled
              className={styles.savedMark}
            />
          )}
          <Badge type={post.type} />
        </span>
      </span>

      <span className={styles.snippet}>{snippet}</span>

      <span className={styles.metrics}>
        <span className={styles.metric}>
          <Icon name="heart" size={12} strokeWidth={1.5} />
          <span>{formatCompact(post.stats.likes)}</span>
        </span>
        <span className={styles.metric}>
          <Icon name="comment" size={12} strokeWidth={1.5} />
          <span>{formatCompact(post.stats.comments)}</span>
        </span>
        <span className={styles.metric}>
          <Icon name="share" size={12} strokeWidth={1.5} />
          <span>{formatCompact(post.stats.shares)}</span>
        </span>
      </span>
    </button>
  );
}
