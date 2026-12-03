import { initialsOf } from '../lib/format';
import styles from './ui.module.css';

interface AvatarProps {
  name: string;
  initials?: string;
  color?: string;
  size?: number;
  className?: string;
}

export function Avatar({ name, initials, color, size = 36, className }: AvatarProps) {
  const text = initials ?? initialsOf(name);
  return (
    <span
      className={[styles.avatar, className].filter(Boolean).join(' ')}
      style={{
        width: size,
        height: size,
        background: color ?? 'var(--accent)',
        fontSize: Math.max(9, Math.round(size * 0.33)),
      }}
      aria-hidden="true"
    >
      {text}
    </span>
  );
}
