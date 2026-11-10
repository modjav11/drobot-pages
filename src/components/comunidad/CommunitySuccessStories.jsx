import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Plus } from 'lucide-react';
import { MediaSlot, Provisional } from './shared';
import './CommunitySuccessStories.css';

const MORPH_NAME = 'cm-case-morph';
const FALLBACK_MS = 750;

const pad = value => String(value).padStart(2, '0');

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Galería cinematográfica: la tarjeta seleccionada se expande hasta ocupar
// el escenario. Sin flechas ni puntos; el contador y la barra solo informan.
export default function CommunitySuccessStories({ data }) {
  const { items } = data;

  const [active, setActive] = useState(0);
  // Capa anterior: permanece debajo mientras la nueva se expande.
  const [previous, setPrevious] = useState(null);

  const cardRefs = useRef([]);
  const stageMediaRef = useRef(null);
  const transitionRef = useRef(null);
  const clearTimer = useRef(0);
  // activeRef: caso en pantalla. target: último caso pedido (lo lee la
  // actualización de la transición, aunque llegue después de otro clic).
  const activeRef = useRef(0);
  const target = useRef(0);

  useEffect(() => () => clearTimeout(clearTimer.current), []);

  function commit(index) {
    if (index === activeRef.current) return;

    setPrevious(activeRef.current);
    activeRef.current = index;
    setActive(index);
  }

  function select(index) {
    if (index === target.current) return;

    target.current = index;

    // Un clic durante la expansión la completa al instante y aplica el
    // nuevo caso cuando la actualización pendiente ya se haya ejecutado.
    if (transitionRef.current) {
      const running = transitionRef.current;

      running.skipTransition();
      running.updateCallbackDone.finally(() => {
        flushSync(() => commit(target.current));
        setPrevious(null);
      });
      return;
    }

    clearTimeout(clearTimer.current);

    const card = cardRefs.current[index]?.querySelector('.cm-case-card-media');
    const canMorph =
      typeof document.startViewTransition === 'function' &&
      !prefersReducedMotion() &&
      card;

    if (!canMorph) {
      commit(index);
      clearTimer.current = setTimeout(
        () => setPrevious(null),
        prefersReducedMotion() ? 0 : FALLBACK_MS
      );
      return;
    }

    // La foto de la tarjeta (estado anterior) y la del escenario (estado
    // nuevo) comparten nombre: el navegador interpola entre ambas.
    card.style.viewTransitionName = MORPH_NAME;
    document.documentElement.classList.add('cm-case-vt');

    const transition = document.startViewTransition(() => {
      card.style.viewTransitionName = '';
      flushSync(() => commit(target.current));
      if (stageMediaRef.current) {
        stageMediaRef.current.style.viewTransitionName = MORPH_NAME;
      }
    });

    transitionRef.current = transition;

    // Si se salta (clic durante la expansión), `ready` se rechaza: es esperado.
    transition.ready.catch(() => {});

    transition.finished.finally(() => {
      if (stageMediaRef.current) {
        stageMediaRef.current.style.viewTransitionName = '';
      }
      document.documentElement.classList.remove('cm-case-vt');
      transitionRef.current = null;
      setPrevious(null);
    });
  }

  const current = items[active];

  return (
    <section className="cm-section cm-cases" aria-labelledby="cm-cases-title">
      <header className="cm-cases-head">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>
        <h2 id="cm-cases-title" data-reveal>{data.title}</h2>
        <p className="cm-cases-intro" data-reveal>
          {data.intro} <Provisional />
        </p>
      </header>

      <div className="cm-stage" data-reveal>
        <div className="cm-stage-media">
          {previous !== null && (
            <div className="cm-stage-layer is-previous" key={`prev-${previous}`}>
              <MediaSlot
                media={{ ...items[previous], id: items[previous].mediaId }}
                tone="deep"
              />
            </div>
          )}

          <div
            ref={stageMediaRef}
            className={`cm-stage-layer is-current${previous !== null ? ' is-entering' : ''}`}
            key={`cur-${active}`}
          >
            <MediaSlot
              media={{ ...current, id: current.mediaId }}
              tone="deep"
            />
          </div>
        </div>

        {/* La información se vuelve a montar para animar su entrada. */}
        <div
          className="cm-stage-info"
          id="cm-case-panel"
          aria-live="polite"
          key={`info-${active}`}
        >
          <p className="cm-stage-kicker">
            <span>{pad(active + 1)}</span> {current.role}
          </p>

          <h3 className="cm-stage-title">
            <span>{current.title}</span>
          </h3>

          <p className="cm-stage-person">{current.personName}</p>
          <p className="cm-stage-text">{current.description}</p>
        </div>

        <div className="cm-stage-progress" aria-hidden="true">
          <span className="cm-stage-count">
            {pad(active + 1)}
            <small> / {pad(items.length)}</small>
          </span>

          <span className="cm-stage-bar">
            <span style={{ width: `${((active + 1) / items.length) * 100}%` }} />
          </span>
        </div>

        <ul className="cm-case-cards" aria-label="Seleccionar caso">
          {items.map((item, index) => (
            <li key={item.id}>
              <button
                ref={element => (cardRefs.current[index] = element)}
                type="button"
                className="cm-case-card"
                aria-pressed={index === active}
                aria-controls="cm-case-panel"
                aria-label={`${item.title}: ${item.personName}, ${item.role}`}
                onClick={() => select(index)}
              >
                <MediaSlot
                  media={{ ...item, id: item.mediaId }}
                  className="cm-case-card-media"
                  tone="deep"
                />

                <span className="cm-case-card-info" aria-hidden="true">
                  <span className="cm-case-card-number">{pad(index + 1)}</span>
                  <span className="cm-case-card-title">{item.title}</span>
                  <span className="cm-case-card-text">{item.description}</span>
                  <span className="cm-case-card-more">
                    <Plus size={14} />
                    <span>{index === active ? 'Activo' : 'Ver caso'}</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
