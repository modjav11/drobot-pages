import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';

import { MediaSlot } from '../comunidad/shared';
import { pendingProjectText, projectTitle } from '../../data/proyectos';
import './ProjectsGallery.css';

// Duración de la expansión (debe coincidir con ProjectsGallery.css).
const EXPAND_MS = 750;

const pad = value => String(value).padStart(2, '0');
const clampPct = value => Math.max(0, Math.min(100, value));

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Galería de proyectos (trasladada de «Casos de Éxito» de Comunidad).
 *
 * La tarjeta elegida se expande hasta ocupar el escenario. La expansión es
 * una animación CSS (clip-path) de la capa nueva, que parte del rectángulo
 * de la tarjeta y siempre queda recortada por el escenario (overflow:
 * hidden). No usa View Transitions: sus capas se pintan sobre toda la
 * ventana y no respetan el recorte del contenedor.
 */
export default function ProjectsGallery({ items }) {
  const [state, setState] = useState({
    active: 0,
    previous: null,
    origin: null,
    seq: 0,
  });

  const stageMediaRef = useRef(null);
  const cardRefs = useRef([]);
  const clearTimer = useRef(0);

  useEffect(() => () => clearTimeout(clearTimer.current), []);

  /**
   * Punto de partida de la expansión, en % del escenario: el rectángulo de
   * la tarjeta. Si la tarjeta está fuera (tableta y móvil, bajo la imagen),
   * la capa se abre desde el centro.
   */
  function originFor(index) {
    const stage = stageMediaRef.current?.getBoundingClientRect();
    const card = cardRefs.current[index]?.getBoundingClientRect();

    if (!stage || !card || !stage.width || !stage.height) return null;

    const inside =
      card.left >= stage.left - 1 &&
      card.right <= stage.right + 1 &&
      card.top >= stage.top - 1 &&
      card.bottom <= stage.bottom + 1;

    if (!inside) return { t: 22, r: 22, b: 22, l: 22 };

    return {
      t: clampPct(((card.top - stage.top) / stage.height) * 100),
      r: clampPct(((stage.right - card.right) / stage.width) * 100),
      b: clampPct(((stage.bottom - card.bottom) / stage.height) * 100),
      l: clampPct(((card.left - stage.left) / stage.width) * 100),
    };
  }

  function select(index) {
    if (index === state.active) return;

    clearTimeout(clearTimer.current);

    const reduced = prefersReducedMotion();

    // La capa anterior queda debajo mientras la nueva se expande. Un clic
    // durante la expansión la sustituye sin esperar: nada queda bloqueado.
    setState(current => ({
      active: index,
      previous: reduced ? null : current.active,
      origin: reduced ? null : originFor(index),
      seq: current.seq + 1,
    }));

    if (!reduced) {
      clearTimer.current = setTimeout(
        () => setState(current => ({ ...current, previous: null })),
        EXPAND_MS + 50
      );
    }
  }

  // ← → (e Inicio / Fin) mueven el foco entre tarjetas.
  function handleKeyDown(event, index) {
    const keys = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: items.length - 1,
    };

    if (!(event.key in keys)) return;

    event.preventDefault();

    const next = (keys[event.key] + items.length) % items.length;

    cardRefs.current[next]?.focus();
  }

  const { active, previous, origin, seq } = state;
  const current = items[active];
  const facts = [current.category, current.date, current.status].filter(Boolean);

  const originStyle = origin
    ? {
        '--from-t': `${origin.t}%`,
        '--from-r': `${origin.r}%`,
        '--from-b': `${origin.b}%`,
        '--from-l': `${origin.l}%`,
      }
    : undefined;

  return (
    <div className="pg-stage">
      <div ref={stageMediaRef} className="pg-stage-media">
        {previous !== null && (
          <div className="pg-stage-layer is-previous" key={`prev-${previous}-${seq}`}>
            <MediaSlot
              media={{ ...items[previous], id: items[previous].mediaId }}
              tone="deep"
            />
          </div>
        )}

        <div
          className={`pg-stage-layer is-current${previous !== null ? ' is-entering' : ''}`}
          key={`cur-${active}-${seq}`}
          style={originStyle}
        >
          <MediaSlot media={{ ...current, id: current.mediaId }} tone="deep" />
        </div>
      </div>

      {/* La información se vuelve a montar para animar su entrada. */}
      <div
        className="pg-stage-info"
        id="pg-panel"
        aria-live="polite"
        key={`info-${active}`}
      >
        <p className="pg-stage-kicker">
          <span>{pad(active + 1)}</span>
          {current.category}
        </p>

        <h2 className="pg-stage-title">
          <span>{projectTitle(current, active)}</span>
        </h2>

        <p className="pg-stage-text">
          {current.description ?? pendingProjectText.description}
        </p>

        {facts.length > 0 && (
          <p className="pg-stage-facts">{facts.join(' · ')}</p>
        )}
      </div>

      <div className="pg-stage-progress" aria-hidden="true">
        <span className="pg-stage-count">
          {pad(active + 1)}
          <small> / {pad(items.length)}</small>
        </span>

        <span className="pg-stage-bar">
          <span style={{ width: `${((active + 1) / items.length) * 100}%` }} />
        </span>
      </div>

      <ul className="pg-cards" aria-label="Seleccionar proyecto">
        {items.map((item, index) => {
          const title = projectTitle(item, index);
          const isActive = index === active;

          return (
            <li key={item.id}>
              <button
                ref={element => (cardRefs.current[index] = element)}
                type="button"
                className="pg-card"
                aria-pressed={isActive}
                aria-controls="pg-panel"
                aria-label={`${title}${item.category ? `, ${item.category}` : ''}`}
                onClick={() => select(index)}
                onKeyDown={event => handleKeyDown(event, index)}
              >
                <MediaSlot
                  media={{ ...item, id: item.mediaId }}
                  className="pg-card-media"
                  tone="deep"
                />

                <span className="pg-card-info" aria-hidden="true">
                  <span className="pg-card-number">{pad(index + 1)}</span>
                  <span className="pg-card-title">{title}</span>
                  <span className="pg-card-text">
                    {item.description ?? pendingProjectText.description}
                  </span>
                  <span className="pg-card-more">
                    <Plus size={14} />
                    <span>{isActive ? 'Activo' : 'Ver proyecto'}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
