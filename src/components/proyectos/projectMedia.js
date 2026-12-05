// Utilidades de la galería y de la ficha de proyectos.

const YOUTUBE_ID = /^[\w-]{11}$/;

/**
 * Interpreta la URL de un vídeo. Devuelve:
 *   { kind: 'embed', src }  YouTube (sin cookies) o Vimeo, para <iframe>.
 *   { kind: 'file', src }   archivo .mp4/.webm/.ogg, para <video>.
 *   { kind: 'link', src }   otro enlace http(s), se abre aparte.
 *   null                    URL vacía, inválida o con otro protocolo.
 */
export function videoSource(url) {
  if (!url) return null;

  let parsed;

  try {
    parsed = new URL(url, window.location.origin);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname.replace(/^(www|m)\./, '');
  let youtubeId = null;

  if (host === 'youtu.be') {
    youtubeId = parsed.pathname.split('/')[1];
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    youtubeId =
      parsed.searchParams.get('v') ??
      parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
  }

  if (youtubeId && YOUTUBE_ID.test(youtubeId)) {
    return {
      kind: 'embed',
      src: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
    };
  }

  const vimeoId = host.endsWith('vimeo.com')
    ? parsed.pathname.match(/\/(?:video\/)?(\d+)/)?.[1]
    : null;

  if (vimeoId) {
    return { kind: 'embed', src: `https://player.vimeo.com/video/${vimeoId}` };
  }

  if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
    return { kind: 'file', src: parsed.href };
  }

  return { kind: 'link', src: parsed.href };
}

/** Iniciales del autor (máximo dos). */
export function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}
