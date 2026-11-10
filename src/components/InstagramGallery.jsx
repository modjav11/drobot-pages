import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUpRight, Camera, Instagram, Pause, Play } from 'lucide-react';

import { content } from '../data/content';
import { instagram, PENDING_SLOTS } from '../data/instagram';
import './InstagramGallery.css';

// Los espacios pendientes solo existen en desarrollo.
const SHOW_PENDING = import.meta.env.DEV;

// Cada mitad de la cinta repite la secuencia hasta tener al menos este
// número de fotografías, para que el bucle nunca deje huecos.
const MIN_PER_HALF = 10;
// Segundos por fotografía: velocidad constante sea cual sea el número.
const SECONDS_PER_ITEM = 5;

const pad = value => String(value).padStart(2, '0');

function Post({ post, hidden }) {
  // Solo la primera copia es accesible; las demás son decorativas.
  const decorative = hidden ? { tabIndex: -1, 'aria-hidden': true } : {};

  if (post.pending) {
    return (
      <li className="ig-item">
        <div className="ig-tile is-pending" aria-hidden="true">
          <Camera className="ig-pending-icon" strokeWidth={1} />
          <span className="ig-pending-label">
            Publicación pendiente · {post.id}
          </span>
        </div>
      </li>
    );
  }

  return (
    <li className="ig-item">
      <a
        className="ig-tile"
        href={post.permalink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ver publicación en Instagram: ${post.alt}`}
        {...decorative}
      >
        <img
          src={post.image}
          alt={hidden ? '' : post.alt}
          width={post.width}
          height={post.height}
          loading="lazy"
          decoding="async"
        />
        <span className="ig-overlay" aria-hidden="true">
          <Instagram size={28} strokeWidth={1.6} />
          <span>Ver publicación</span>
        </span>
      </a>
    </li>
  );
}

/**
 * «Drobot en movimiento.» Cinta fotográfica horizontal (Inicio).
 *
 * Escritorio con ratón: desplazamiento continuo con una animación CSS (sin
 * temporizadores). Se pausa con el cursor encima, con el foco dentro o con
 * el botón. Pantallas táctiles y movimiento reducido: sin animación,
 * desplazamiento manual con scroll-snap.
 */
export default function InstagramGallery() {
  const [paused, setPaused] = useState(false);
  // Modo manual: con el foco dentro, la animación se sustituye por el
  // desplazamiento del contenedor (misma posición) para poder mostrar la
  // publicación enfocada. Al salir, se reanuda desde ese mismo punto.
  const [manual, setManual] = useState(false);
  const [resumeAt, setResumeAt] = useState(0);
  const marqueeRef = useRef(null);
  const trackRef = useRef(null);

  const real = instagram.posts.filter(post => post.image && post.permalink);
  const pending = SHOW_PENDING && !real.length
    ? Array.from({ length: PENDING_SLOTS }, (_, index) => ({
        id: `IG-${pad(index + 1)}`,
        pending: true,
      }))
    : [];
  const items = real.length ? real : pending;
  const hasGallery = items.length > 0;

  const repeats = hasGallery ? Math.ceil(MIN_PER_HALF / items.length) : 0;
  // Dos mitades idénticas; cada una repite la secuencia `repeats` veces.
  const groups = repeats * 2;
  const seconds = items.length * repeats * SECONDS_PER_ITEM;

  function handleFocus(event) {
    const marquee = marqueeRef.current;
    const track = trackRef.current;

    if (!manual) {
      // Solo si la cinta se está animando (no en táctil ni movimiento reducido).
      if (getComputedStyle(track).animationName === 'none') return;

      const offset = new DOMMatrix(getComputedStyle(track).transform).m41;

      flushSync(() => setManual(true));
      marquee.scrollLeft = -offset;
    }

    event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function handleBlur(event) {
    const marquee = marqueeRef.current;

    if (!manual || marquee.contains(event.relatedTarget)) return;

    const half = trackRef.current.scrollWidth / 2;
    const progress = half ? (marquee.scrollLeft % half) / half : 0;

    flushSync(() => {
      setResumeAt(-progress * seconds);
      setManual(false);
    });
    marquee.scrollLeft = 0;
  }

  return (
    <section
      id="instagram"
      className="section ig-section"
      tabIndex={-1}
      aria-labelledby="ig-title"
    >
      <header className="ig-head">
        <div className="ig-head-copy">
          <p className="eyebrow">{instagram.eyebrow}</p>
          <h2 id="ig-title">{instagram.title}</h2>
          <p className="lead">{instagram.intro}</p>
        </div>

        <div className="ig-head-actions">
          {hasGallery && (
            <button
              type="button"
              className="ig-toggle"
              aria-controls="ig-marquee"
              onClick={() => setPaused(value => !value)}
            >
              {paused ? (
                <Play size={16} aria-hidden="true" />
              ) : (
                <Pause size={16} aria-hidden="true" />
              )}
              {paused ? 'Reanudar galería' : 'Pausar galería'}
            </button>
          )}

          <a
            className="ig-profile"
            href={content.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Instagram size={18} aria-hidden="true" />
            Ver perfil {instagram.handle}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </header>

      {hasGallery ? (
        <div
          id="ig-marquee"
          ref={marqueeRef}
          className={`ig-marquee${paused ? ' is-paused' : ''}${manual ? ' is-manual' : ''}`}
          role="region"
          aria-label={`Publicaciones de Instagram de Drobot${paused ? ' (en pausa)' : ''}`}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          <div
            ref={trackRef}
            className="ig-track"
            style={{
              '--ig-duration': `${seconds}s`,
              animationDelay: `${resumeAt}s`,
            }}
          >
            {Array.from({ length: groups }, (_, group) => (
              <ul
                key={group}
                className={`ig-list${group > 0 ? ' is-copy' : ''}`}
                aria-hidden={group > 0 ? true : undefined}
              >
                {items.map(post => (
                  <Post key={post.id} post={post} hidden={group > 0} />
                ))}
              </ul>
            ))}
          </div>
        </div>
      ) : (
        // Producción sin fotografías: solo la invitación al perfil oficial.
        <a
          className="ig-empty"
          href={content.socials.instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Instagram className="ig-empty-icon" strokeWidth={1.2} aria-hidden="true" />
          <span className="ig-empty-copy">
            <span className="ig-empty-handle">{instagram.handle}</span>
            <span className="ig-empty-text">
              Sigue nuestras actividades y publicaciones en Instagram.
            </span>
          </span>
          <ArrowUpRight className="ig-empty-arrow" size={28} aria-hidden="true" />
        </a>
      )}
    </section>
  );
}
