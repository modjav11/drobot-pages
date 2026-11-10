import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

import { content } from '../data/content';
import './Perspectiva.css';

// La fotografía pendiente solo se identifica en desarrollo.
const SHOW_PENDING_MEDIA = import.meta.env.DEV;

// A partir de este ancho el marco es sticky; debe coincidir con el CSS.
const STICKY_QUERY = '(min-width: 1024px)';

const pad = value => String(value).padStart(2, '0');
const clamp01 = value => Math.max(0, Math.min(1, value));

export default function Perspectiva({ onOpenView }) {
  const { perspective } = content;

  const columnRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);

  // Parallax: la imagen, más alta que el marco, se desplaza dentro de él
  // en proporción al scroll. No intercepta ni modifica el desplazamiento.
  useEffect(() => {
    const column = columnRef.current;
    const frame = frameRef.current;
    const media = mediaRef.current;

    const sticky = window.matchMedia(STICKY_QUERY);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let frameId = 0;

    function update() {
      frameId = 0;

      // Sección oculta (otra vista activa): no hay nada que calcular.
      if (!frame.offsetParent) return;

      const travel = media.offsetHeight - frame.offsetHeight;

      if (travel <= 0) return;

      let progress = 0.5;

      if (!reduced.matches) {
        const viewport = window.innerHeight;

        if (sticky.matches) {
          // De la entrada de la columna en pantalla hasta que el marco se
          // libera al final del contenido.
          const top = column.getBoundingClientRect().top;
          const stickyTop = parseFloat(getComputedStyle(frame).top) || 0;
          const distance =
            viewport - stickyTop + column.offsetHeight - frame.offsetHeight;

          progress = (viewport - top) / Math.max(1, distance);
        } else {
          // Sin sticky: mientras el marco cruza la ventana.
          const rect = frame.getBoundingClientRect();

          progress = (viewport - rect.top) / (viewport + rect.height);
        }
      }

      media.style.transform =
        `translate3d(0, ${(-clamp01(progress) * travel).toFixed(1)}px, 0)`;
    }

    function request() {
      if (!frameId) frameId = requestAnimationFrame(update);
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    sticky.addEventListener('change', request);
    reduced.addEventListener('change', request);

    const resizeObserver = new ResizeObserver(request);
    resizeObserver.observe(column);
    resizeObserver.observe(media);

    update();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      sticky.removeEventListener('change', request);
      reduced.removeEventListener('change', request);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <section
      id="perspectiva"
      className="section perspective"
      tabIndex={-1}
      aria-labelledby="perspectiva-title"
    >
      <header className="persp-intro">
        <p className="eyebrow">{perspective.eyebrow}</p>
        <h2 id="perspectiva-title">{perspective.title}</h2>
        <p className="lead">{perspective.description}</p>
      </header>

      <div ref={columnRef} className="persp-media-col">
        <figure ref={frameRef} className="persp-frame">
          <div ref={mediaRef} className="persp-media">
            {perspective.image ? (
              <img
                src={perspective.image}
                alt={perspective.alt}
                loading="lazy"
                decoding="async"
              />
            ) : (
              // Superficie de marca con el logo oficial; no simula una foto.
              <div className="persp-surface" aria-hidden="true">
                <span className="persp-surface-logo" />
              </div>
            )}
          </div>

          {!perspective.image && SHOW_PENDING_MEDIA && (
            <span className="persp-pending" aria-hidden="true">
              Fotografía pendiente · N-01 · vertical 2:3
            </span>
          )}
        </figure>
      </div>

      <ol className="persp-blocks">
        {perspective.blocks.map((block, index) => (
          <li className="persp-block" key={block.title}>
            <span className="persp-index" aria-hidden="true">
              {pad(index + 1)}
            </span>

            <h3>{block.title}</h3>
            <p>{block.text}</p>

            <ul>
              {block.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div className="persp-links">
        <a
          className="text-link"
          href="#/productos"
          onClick={event => onOpenView(event, 'productos')}
        >
          Ver la galería de productos
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
