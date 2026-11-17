import { useEffect, useRef } from 'react';
import { ArrowUpRight, BadgeCheck, ChevronRight } from 'lucide-react';

import CourseCover from './cursos/CourseCover';
import { hrefFor, STUDY_LEVELS } from './useHashView';
import { academia } from '../data/academia';
import { cursos } from '../data/cursos';
import './Academia.css';

const pad = number => String(number).padStart(2, '0');

/**
 * Migas de Academia para sus páginas internas (Módulos, Certificaciones).
 * `tone`: light | dark (sobre el panel azul de Módulos).
 */
export function AcademyCrumbs({ current, onOpenView, tone = 'light' }) {
  return (
    <nav
      className={`ac-crumbs tone-${tone}`}
      aria-label="Ruta de navegación"
    >
      <ol>
        <li>
          <a
            href={hrefFor('academia')}
            onClick={event => onOpenView(event, 'academia')}
          >
            Academia
          </a>
        </li>
        <li aria-hidden="true">
          <ChevronRight size={14} />
        </li>
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}

// Composiciones gráficas de cada acceso (sin fotografías).

function ModulesVisual() {
  const covers = cursos.items.slice(0, 3);

  return (
    <div className="ac-visual ac-visual-modules" aria-hidden="true">
      {covers.map((course, index) => (
        <span className="ac-module-tile" key={course.id}>
          <CourseCover course={course} index={index} />
        </span>
      ))}
    </div>
  );
}

function RoutesVisual() {
  return (
    <div className="ac-visual ac-visual-routes" aria-hidden="true">
      <ol className="ac-route">
        {STUDY_LEVELS.map((level, index) => (
          <li className="ac-route-stop" key={level.id}>
            <span className="ac-route-node">{pad(index + 1)}</span>
            <span className="ac-route-label">{level.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CertificationsVisual() {
  return (
    <div className="ac-visual ac-visual-certs" aria-hidden="true">
      <span className="ac-seal">
        <span className="ac-seal-ring" />
        <span className="ac-seal-ring is-inner" />
        <BadgeCheck className="ac-seal-icon" strokeWidth={1} />
      </span>
    </div>
  );
}

const VISUALS = {
  modulos: ModulesVisual,
  rutas: RoutesVisual,
  certificaciones: CertificationsVisual,
};

// Vista Academia (#/academia): portada de acceso a Módulos, Rutas de
// estudio y Certificaciones. No repite el catálogo de Módulos.
export default function Academia({ onOpenView }) {
  const titleRef = useRef(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="academy" aria-labelledby="ac-title">
      <header className="ac-head">
        <p className="eyebrow">{academia.eyebrow}</p>

        <h1 id="ac-title" ref={titleRef} tabIndex={-1}>
          {academia.title}
        </h1>

        <div className="ac-head-copy">
          <p className="ac-intro">{academia.intro}</p>
          <p className="ac-lead">{academia.lead}</p>
        </div>
      </header>

      <ul className="ac-areas">
        {academia.areas.map((area, index) => {
          const Visual = VISUALS[area.id];

          return (
            <li className={`ac-area is-${area.id}`} key={area.id}>
              <a
                className="ac-card"
                href={hrefFor(area.path)}
                aria-labelledby={`ac-${area.id}-title`}
                aria-describedby={`ac-${area.id}-text`}
                onClick={event => onOpenView(event, area.path)}
              >
                <Visual />

                <span className="ac-card-body">
                  <span className="ac-card-index" aria-hidden="true">
                    {pad(index + 1)} / {pad(academia.areas.length)}
                  </span>

                  <span className="ac-card-title" id={`ac-${area.id}-title`}>
                    {area.title}
                  </span>

                  <span className="ac-card-text" id={`ac-${area.id}-text`}>
                    {area.description}
                  </span>

                  <span className="ac-card-action" aria-hidden="true">
                    {area.action}
                    <span className="ac-card-arrow" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
