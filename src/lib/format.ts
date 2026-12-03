const numberFormatter = new Intl.NumberFormat('es-ES');

export const DAY_MS = 86_400_000;

/** Comprueba si una fecha ISO cae dentro de los últimos `days` días. */
export function withinDays(iso: string | undefined, days: number, now = Date.now()): boolean {
  if (!iso) return false;
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return false;
  return now - time <= days * DAY_MS;
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatCompact(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0';
  if (value >= 1_000_000) {
    const n = value / 1_000_000;
    return `${trim(n)} M`;
  }
  if (value >= 1_000) {
    const n = value / 1_000;
    return `${trim(n)} mil`;
  }
  return String(Math.round(value));
}

function trim(value: number): string {
  return value.toFixed(1).replace('.', ',').replace(',0', '');
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function relativeTime(iso?: string, fallback?: string): string {
  if (fallback) return fallback;
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diff = Date.now() - date.getTime();
  if (diff < 0) return 'Ahora mismo';
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'Ahora mismo';
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `Hace ${days} d`;
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export const TYPE_LABEL = {
  video: 'Video',
  image: 'Imagen',
  text: 'Texto',
} as const;

export function paragraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}
