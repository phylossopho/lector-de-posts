import type { Post } from './types';

const POSTERS: Record<string, string> = {
  ember: 'linear-gradient(135deg, #7c2d12 0%, #dc2626 55%, #f59e0b 100%)',
  night: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #7c3aed 100%)',
  ocean: 'linear-gradient(135deg, #082f49 0%, #0369a1 60%, #22d3ee 100%)',
  sunset: 'linear-gradient(135deg, #312e81 0%, #be185d 55%, #f59e0b 100%)',
  forest: 'linear-gradient(135deg, #064e3b 0%, #0f766e 60%, #84cc16 100%)',
  slate: 'linear-gradient(135deg, #1e293b 0%, #475569 60%, #94a3b8 100%)',
};

export function posterCss(key?: string): string {
  return (key && POSTERS[key]) || POSTERS.night;
}

/**
 * Deduce la URL del plugin público de Facebook a partir del enlace del post.
 * No necesita token ni app de Meta.
 */
export function embedUrlFor(post: Post, width = 800, autoplay = false): string | null {
  if (post.media?.embedUrl) {
    if (!autoplay) return post.media.embedUrl;
    try {
      const url = new URL(post.media.embedUrl);
      if (!url.searchParams.has('autoplay')) url.searchParams.set('autoplay', 'true');
      return url.toString();
    } catch {
      return post.media.embedUrl;
    }
  }

  let url: URL;
  try {
    url = new URL(post.url);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '');
  if (host !== 'facebook.com' && host !== 'm.facebook.com' && host !== 'web.facebook.com') {
    return null;
  }
  if (url.pathname === '/' || url.pathname === '') return null;

  const kind = post.type === 'video' ? 'video' : 'post';
  const params = new URLSearchParams({
    href: post.url,
    width: String(width),
    show_text: kind === 'video' ? 'false' : 'true',
  });
  if (autoplay) params.set('autoplay', 'true');
  return `https://www.facebook.com/plugins/${kind}.php?${params.toString()}`;
}
