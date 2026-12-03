import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './ui.module.css';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  variant?: 'boxed' | 'soft' | 'ghost';
  size?: number;
  active?: boolean;
}

export function IconButton({
  label,
  children,
  variant = 'boxed',
  size = 32,
  active = false,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={active || undefined}
      className={[
        styles.iconButton,
        styles[variant],
        active ? styles.iconButtonActive : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ width: size, height: size }}
      {...rest}
    >
      {children}
    </button>
  );
}
