import { useEffect, useRef } from 'react';
import { Briefcase, Cpu, GraduationCap, School } from 'lucide-react';
import { MediaSlot, Provisional } from './shared';
import './BadgeRoadmap.css';

const icons = {
  school: School,
  graduation: GraduationCap,
  specialization: Cpu,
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

export default function BadgeRoadmap({ data }) {
  const { stages } = data;

  const listRef = useRef(null);
  const trackRef = useRef(null);
  const clipRef = useRef(null);

  // Progreso ligado al scroll real: ilumina la línea y activa los hitos que
  // ya alcanzó. No intercepta ni modifica el desplazamiento.
  useEffect(() => {
    const list = listRef.current;
    const track = trackRef.current;
    const clip = clipRef.current;
    const stops = [...list.querySelectorAll('.cm-stop')];

    const horizontal = window.matchMedia(HORIZONTAL_QUERY);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let frameId = 0;

    function update() {
      frameId = 0;

      if (!list.offsetParent) return;

      const viewport = window.innerHeight;
      const still = reduced.matches;

      list.classList.toggle('is-animated', !still);

      if (horizontal.matches) {
        // La pista SVG se alinea con la franja de las insignias.
        const band = list.querySelector('.cm-stop-band');

        track.style.top = `${band.offsetTop}px`;
        track.style.height = `${band.offsetHeight}px`;

        const top = band.getBoundingClientRect().top;
        const progress = still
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
            still || (progress > 0.001 && progress >= at - 0.001)
          );
        });
      } else {
        const rect = list.getBoundingClientRect();
        const progress = still
          ? 1
          : clamp01((viewport * 0.75 - rect.top) / rect.height);

        list.style.setProperty('--route-progress', progress.toFixed(4));

        stops.forEach(stop => {
          const badge = stop.querySelector('.cm-badge').getBoundingClientRect();
          const at = (badge.top + badge.height / 2 - rect.top) / rect.height;

          stop.classList.toggle('is-reached', still || progress >= at);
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
    <section
      className="cm-section cm-roadmap"
      aria-labelledby="cm-roadmap-title"
    >
      <header className="cm-roadmap-head">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>
        <h2 id="cm-roadmap-title" data-reveal>{data.title}</h2>
        <p className="cm-roadmap-intro" data-reveal>
          {data.intro} <Provisional />
        </p>
        <p className="cm-roadmap-note" data-reveal>{data.note}</p>
      </header>

      <div className="cm-route">
        <svg
          ref={trackRef}
          className="cm-route-track"
          viewBox="0 0 1000 220"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="cm-route-clip">
              <rect ref={clipRef} x="0" y="0" width="0" height="220" />
            </clipPath>
          </defs>

          <path className="cm-route-base" d={ROUTE} />
          <path
            className="cm-route-lit"
            d={ROUTE}
            clipPath="url(#cm-route-clip)"
          />
        </svg>

        <ol ref={listRef} className="cm-route-list">
          {stages.map((stage, index) => {
            const Icon = icons[stage.icon] ?? GraduationCap;
            const placement = index % 2 ? 'is-up' : 'is-down';

            return (
              <li key={stage.id} className={`cm-stop ${placement}`}>
                <div className="cm-stop-band">
                  {/* Distintivo original, construido con CSS e iconografía. */}
                  <span className="cm-badge" aria-hidden="true">
                    <span className="cm-badge-core">
                      <Icon strokeWidth={1.4} />
                    </span>
                    <span className="cm-badge-number">{pad(index + 1)}</span>
                  </span>
                </div>

                <div className="cm-stop-body">
                  <p className="cm-stop-kicker">ETAPA {pad(index + 1)}</p>
                  <h3>{stage.name}</h3>
                  <p className="cm-stop-text">{stage.text}</p>
                  <MediaSlot
                    media={stage.media}
                    className="cm-stop-media"
                    tone="ice"
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
