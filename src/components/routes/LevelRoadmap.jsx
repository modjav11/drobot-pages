import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  Backpack,
  Briefcase,
  GraduationCap,
  School,
} from 'lucide-react';

import { MediaSlot, Provisional } from '../comunidad/shared';
import { hrefFor } from '../useHashView';
import { estados } from '../../data/cursos';
import './LevelRoadmap.css';

const icons = {
  backpack: Backpack,
  school: School,
  graduation: GraduationCap,
  professional: Briefcase,
};

// Ruta horizontal a partir de este ancho; debe coincidir con el CSS.
const HORIZONTAL_QUERY = '(min-width: 900px)';

// Coordenadas del trazado en el viewBox (1000 × 220): centros de las cuatro
// columnas, alternando abajo (170) y arriba (50).
const START_X = 125;
const END_X = 875;
const ROUTE =
  'M125 170 C 250 170, 250 50, 375 50 S 500 170, 625 170 S 750 50, 875 50';

const pad = value => String(value).padStart(2, '0');
const clamp01 = value => Math.max(0, Math.min(1, value));

/**
 * Ruta de insignias (antes en Comunidad). Mismo trazado, insignias y
 * animación ligada al scroll; cada insignia abre la ruta de su nivel.
 */
export default function LevelRoadmap({ levels, onOpenView }) {
  const listRef = useRef(null);
  const trackRef = useRef(null);
  const clipRef = useRef(null);

  // Progreso ligado al scroll real: ilumina la línea y activa los hitos que
  // ya alcanzó. No intercepta ni modifica el desplazamiento.
  useEffect(() => {
    const list = listRef.current;
    const track = trackRef.current;
    const clip = clipRef.current;
    const stops = [...list.querySelectorAll('.lr-stop')];

    const horizontal = window.matchMedia(HORIZONTAL_QUERY);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let frameId = 0;

    function update() {
      frameId = 0;

      if (!list.offsetParent) return;

      const viewport = window.innerHeight;
      // Al final del documento la ruta se completa: en pantallas altas la
      // página puede no tener recorrido suficiente para alcanzar el último hito.
      const atEnd =
        window.scrollY + viewport >=
        document.documentElement.scrollHeight - 2;
      const still = reduced.matches;
      const full = still || atEnd;

      list.classList.toggle('is-animated', !still);

      if (horizontal.matches) {
        // La pista SVG se alinea con la franja de las insignias.
        const band = list.querySelector('.lr-stop-band');

        track.style.top = `${band.offsetTop}px`;
        track.style.height = `${band.offsetHeight}px`;

        const top = band.getBoundingClientRect().top;
        const progress = full
          ? 1
          : clamp01((viewport * 0.85 - top) / (viewport * 0.5));

        clip.setAttribute(
          'width',
          String(START_X + progress * (END_X - START_X))
        );

        stops.forEach((stop, index) => {
          const at = index / (stops.length - 1);

          stop.classList.toggle(
            'is-reached',
            full || (progress > 0.001 && progress >= at - 0.001)
          );
        });
      } else {
        const rect = list.getBoundingClientRect();
        const progress = full
          ? 1
          : clamp01((viewport * 0.75 - rect.top) / rect.height);

        list.style.setProperty('--route-progress', progress.toFixed(4));

        stops.forEach(stop => {
          const badge = stop.querySelector('.lr-badge').getBoundingClientRect();
          const at = (badge.top + badge.height / 2 - rect.top) / rect.height;

          stop.classList.toggle('is-reached', full || progress >= at);
        });
      }
    }

    function request() {
      if (!frameId) frameId = requestAnimationFrame(update);
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    horizontal.addEventListener('change', request);
    reduced.addEventListener('change', request);

    const resizeObserver = new ResizeObserver(request);
    resizeObserver.observe(list);

    update();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      horizontal.removeEventListener('change', request);
      reduced.removeEventListener('change', request);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="lr-route">
      <svg
        ref={trackRef}
        className="lr-route-track"
        viewBox="0 0 1000 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="lr-route-clip">
            <rect ref={clipRef} x="0" y="0" width="0" height="220" />
          </clipPath>
        </defs>

        <path className="lr-route-base" d={ROUTE} />
        <path
          className="lr-route-lit"
          d={ROUTE}
          clipPath="url(#lr-route-clip)"
        />
      </svg>

      <ol ref={listRef} className="lr-route-list">
        {levels.map((level, index) => {
          const Icon = icons[level.icon] ?? GraduationCap;
          const placement = index % 2 ? 'is-up' : 'is-down';
          const path = `rutas-estudio/${level.slug}`;
          const open = event => onOpenView(event, path);

          return (
            <li key={level.id} className={`lr-stop ${placement}`}>
              <div className="lr-stop-band">
                {/* Distintivo original, construido con CSS e iconografía. */}
                <a
                  className="lr-badge-link"
                  href={hrefFor(path)}
                  aria-label={`Etapa ${pad(index + 1)}: ${level.name}. Ver su ruta de estudio`}
                  onClick={open}
                >
                  <span className="lr-badge" aria-hidden="true">
                    <span className="lr-badge-core">
                      <Icon strokeWidth={1.4} />
                    </span>
                    <span className="lr-badge-number">{pad(index + 1)}</span>
                  </span>
                </a>
              </div>

              <div className="lr-stop-body">
                <p className="lr-stop-kicker">ETAPA {pad(index + 1)}</p>
                <h3>{level.name}</h3>

                {estados[level.status] && (
                  <p className="lr-stop-status">
                    {estados[level.status].label}
                  </p>
                )}

                <p className="lr-stop-text">
                  {level.description}{' '}
                  {level.descriptionProvisional && <Provisional />}
                </p>

                {/* Duplica el enlace de la insignia para el ratón; el
                    teclado y los lectores usan solo la insignia. */}
                <a
                  className="lr-stop-more"
                  href={hrefFor(path)}
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={open}
                >
                  Ver ruta
                  <ArrowRight size={16} />
                </a>

                <MediaSlot
                  media={{ id: level.mediaId, image: level.image, alt: level.alt }}
                  className="lr-stop-media"
                  tone="ice"
                />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
