import { TYPE_LABEL } from '../lib/format';
import type { PostType } from '../lib/types';
import styles from './ui.module.css';

interface BadgeProps {
  type: PostType;
  className?: string;
}

export function Badge({ type, className }: BadgeProps) {
  return (
    <span className={[styles.badge, styles[type], className].filter(Boolean).join(' ')}>
      {TYPE_LABEL[type]}
    </span>
  );
}
