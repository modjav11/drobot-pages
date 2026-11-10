import { Fragment, useEffect, useRef, useState } from 'react';
import {
  CircuitBoard,
  Clock,
  Flag,
  ListChecks,
  MousePointerClick,
  Play,
  X,
} from 'lucide-react';

import { estados } from '../../data/cursos';
import { pendingStudy } from '../../data/rutasEstudio';

// Por debajo de este ancho el panel se abre bajo el paso seleccionado.
const COMPACT_QUERY = '(max-width: 1023px)';

// Textos de cada tipo de paso (data/rutasEstudio.js documenta los tipos).
const STEP_TYPES = {
  and: {
    single: 'Obligatorio',
    multiple: 'Completa todos estos módulos',
    connector: 'AND',
  },
  or: {
    single: 'Alternativa',
    multiple: 'Completa uno de estos módulos',
    connector: 'OR',
  },
  optional: {
    single: 'Opcional',
    multiple: 'Contenido opcional',
    connector: '+',
  },
};

const MODULE_TYPE = {
  and: 'Obligatorio',
  or: 'Alternativo (OR)',
  optional: 'Opcional',
};

const pad = value => String(value).padStart(2, '0');
const hoursText = hours =>
  typeof hours === 'number' ? `${hours} h` : pendingStudy.hours;

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches
  );

  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);

    list.addEventListener('change', update);

    return () => list.removeEventListener('change', update);
  }, [query]);

  return matches;
}

function StatusTag({ status }) {
  const estado = estados[status];

  if (!estado) return null;

  return (
    <span className={`sf-tag tone-${estado.tone}`}>{estado.label}</span>
  );
}

/** Panel de información del módulo seleccionado. */
function ModulePanel({ entry, modulesById, compact, onClose, panelRef }) {
  if (!entry) {
    return (
      <div className="sf-panel is-empty">
        <MousePointerClick
          className="sf-panel-icon"
          strokeWidth={1.3}
          aria-hidden="true"
        />
        <p className="sf-panel-kicker">INFORMACIÓN DEL MÓDULO</p>
        <p className="sf-panel-text">
          Selecciona un módulo del diagrama para ver su duración,
          descripción y requisitos.
        </p>
      </div>
    );
  }

  const { module, step, stepIndex } = entry;
  const requires = module.requires
    .map(id => modulesById[id])
    .filter(Boolean);

  return (
    <section
      ref={panelRef}
      id="sf-panel"
      className="sf-panel"
      aria-labelledby="sf-panel-title"
      aria-live="polite"
    >
      <div className="sf-panel-top">
        <p className="sf-panel-kicker">
          PASO {pad(stepIndex + 1)} · {module.code}
        </p>

        {compact && (
          <button
            type="button"
            className="sf-panel-close"
            aria-label="Cerrar la información del módulo"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      <h2 id="sf-panel-title">{module.title ?? pendingStudy.module}</h2>

      <dl className="sf-panel-facts">
        <div>
          <dt>Duración</dt>
          <dd className={typeof module.hours === 'number' ? '' : 'is-pending'}>
            {hoursText(module.hours)}
          </dd>
        </div>
        <div>
          <dt>Tipo</dt>
          <dd>{MODULE_TYPE[step.type]}</dd>
        </div>
        <div>
          <dt>Estado</dt>
          <dd><StatusTag status={module.status} /></dd>
        </div>
      </dl>

      <p className="sf-panel-text">
        {module.description ?? pendingStudy.description}
      </p>

      <div className="sf-panel-requires">
        <p className="sf-panel-kicker">
          <ListChecks size={15} aria-hidden="true" /> REQUISITOS
        </p>

        {requires.length ? (
          <ul>
            {requires.map(item => (
              <li key={item.id}>
                {item.code} · {item.title ?? pendingStudy.module}
              </li>
            ))}
          </ul>
        ) : (
          <p className="sf-panel-text">Sin requisitos confirmados.</p>
        )}
      </div>
    </section>
  );
}

/**
 * Diagrama de aprendizaje: Inicio → pasos → Fin, unidos por un eje con
 * nodos numerados. Cada paso puede ser AND (todos), OR (uno) u OPTIONAL.
 * Con datos provisionales solo hay pasos AND de un módulo pendiente.
 */
export default function StudyFlowDiagram({ level }) {
  const { steps } = level.flow;
  const compact = useMediaQuery(COMPACT_QUERY);
  const [selected, setSelected] = useState(null);
  const panelRef = useRef(null);

  const entries = steps.flatMap((step, stepIndex) =>
    step.modules.map(module => ({ module, step, stepIndex }))
  );
  const modulesById = Object.fromEntries(
    entries.map(entry => [entry.module.id, entry.module])
  );
  const current = entries.find(entry => entry.module.id === selected) ?? null;

  // En modo compacto, el panel abierto se desplaza a la vista.
  useEffect(() => {
    if (!compact || !selected) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    panelRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: reduced ? 'instant' : 'smooth',
    });
  }, [compact, selected]);

  function toggle(id) {
    setSelected(value => (value === id ? null : id));
  }

  const panel = (
    <ModulePanel
      entry={current}
      modulesById={modulesById}
      compact={compact}
      panelRef={panelRef}
      onClose={() => setSelected(null)}
    />
  );

  return (
    <div className="sf-layout">
      <ol className="sf-flow" aria-label={`Diagrama de la ruta ${level.name}`}>
        <li className="sf-terminal is-start">
          <span className="sf-node is-terminal" aria-hidden="true">
            <Play size={18} />
          </span>
          <div className="sf-terminal-copy">
            <p className="sf-step-label">INICIO DE LA RUTA</p>
            <p className="sf-terminal-name">{level.name}</p>
          </div>
        </li>

        {steps.map((step, stepIndex) => {
          const type = STEP_TYPES[step.type] ?? STEP_TYPES.and;
          const multiple = step.modules.length > 1;
          const hasSelection = step.modules.some(m => m.id === selected);

          return (
            <li
              key={step.id}
              className={`sf-step type-${step.type}${multiple ? ' is-group' : ''}`}
            >
              <span className="sf-node" aria-hidden="true">
                {pad(stepIndex + 1)}
              </span>

              <div className="sf-step-body">
                <p className="sf-step-label">
                  PASO {pad(stepIndex + 1)}
                  <span className={`sf-type type-${step.type}`}>
                    {multiple ? type.multiple : type.single}
                  </span>
                </p>

                <div className="sf-modules">
                  {step.modules.map((module, index) => {
                    const isSelected = module.id === selected;

                    return (
                      <Fragment key={module.id}>
                        {index > 0 && (
                          <span
                            className={`sf-connector type-${step.type}`}
                            aria-hidden="true"
                          >
                            {type.connector}
                          </span>
                        )}

                        <button
                          type="button"
                          className={`sf-module${module.placeholder ? ' is-placeholder' : ''}`}
                          aria-pressed={isSelected}
                          aria-controls="sf-panel"
                          onClick={() => toggle(module.id)}
                        >
                          <span className="sf-module-cover" aria-hidden="true">
                            <CircuitBoard strokeWidth={1} />
                          </span>

                          <span className="sf-module-info">
                            <span className="sf-module-code">{module.code}</span>
                            <span className="sf-module-title">
                              {module.title ?? pendingStudy.module}
                            </span>
                            <span className="sf-module-meta">
                              <span className="sf-module-hours">
                                <Clock size={14} aria-hidden="true" />
                                {hoursText(module.hours)}
                              </span>
                              <StatusTag status={module.status} />
                            </span>
                          </span>
                        </button>
                      </Fragment>
                    );
                  })}
                </div>

                {compact && hasSelection && panel}
              </div>
            </li>
          );
        })}

        <li className="sf-terminal is-end">
          <span className="sf-node is-terminal" aria-hidden="true">
            <Flag size={18} />
          </span>
          <div className="sf-terminal-copy">
            <p className="sf-step-label">FIN DE LA RUTA</p>
            <p className="sf-terminal-name">{level.name}</p>
          </div>
        </li>
      </ol>

      {!compact && <aside className="sf-aside">{panel}</aside>}
    </div>
  );
}
