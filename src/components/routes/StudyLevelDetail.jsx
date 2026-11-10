import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  Briefcase,
  ChevronRight,
  GraduationCap,
  School,
} from 'lucide-react';

import StudyFlowDiagram from './StudyFlowDiagram';
import { Provisional } from '../comunidad/shared';
import { hrefFor } from '../useHashView';
import { estados } from '../../data/cursos';
import { pendingStudy, studyLevels } from '../../data/rutasEstudio';
import './StudyLevelDetail.css';

const icons = {
  backpack: Backpack,
  school: School,
  graduation: GraduationCap,
  professional: Briefcase,
};

const pad = value => String(value).padStart(2, '0');

// Vista de un nivel (#/rutas-estudio/:nivel): encabezado y diagrama.
export default function StudyLevelDetail({ level, onOpenView }) {
  const titleRef = useRef(null);

  const index = studyLevels.findIndex(item => item.id === level.id);
  const previous = studyLevels[index - 1];
  const next = studyLevels[index + 1];
  const Icon = icons[level.icon] ?? GraduationCap;
  const estado = estados[level.status];

  const confirmedModules = level.modulesConfirmed
    ? level.flow.steps.reduce((sum, step) => sum + step.modules.length, 0)
    : null;

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const link = (path, children, className) => (
    <a
      className={className}
      href={hrefFor(path)}
      onClick={event => onOpenView(event, path)}
    >
      {children}
    </a>
  );

  return (
    <main className="study-level" aria-labelledby="sd-title">
      <header className="sd-head">
        <nav className="sd-breadcrumbs" aria-label="Ruta de navegación">
          <ol>
            <li>{link('rutas-estudio', 'Rutas de estudio')}</li>
            <li aria-hidden="true">
              <ChevronRight size={14} />
            </li>
            <li aria-current="page">{level.name}</li>
          </ol>
        </nav>

        <div className="sd-head-grid">
          <div className="sd-head-copy">
            <p className="eyebrow sd-eyebrow">
              RUTA DE ESTUDIO · ETAPA {pad(index + 1)}
            </p>

            <h1 id="sd-title" ref={titleRef} tabIndex={-1}>
              {level.name}
            </h1>

            <p className="sd-description">
              {level.description}{' '}
              {level.descriptionProvisional && <Provisional />}
            </p>

            <dl className="sd-stats">
              <div>
                <dt>Horas totales</dt>
                <dd className={level.totalHours == null ? 'is-pending' : ''}>
                  {level.totalHours == null
                    ? pendingStudy.hours
                    : `${level.totalHours} h`}
                </dd>
              </div>
              <div>
                <dt>Módulos</dt>
                <dd className={confirmedModules == null ? 'is-pending' : ''}>
                  {confirmedModules ?? pendingStudy.modules}
                </dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>{estado?.label ?? pendingStudy.hours}</dd>
              </div>
            </dl>
          </div>

          {/* Misma insignia que en la ruta de Rutas de estudio. */}
          <span className="sd-badge" aria-hidden="true">
            <span className="sd-badge-core">
              <Icon strokeWidth={1.3} />
            </span>
            <span className="sd-badge-number">{pad(index + 1)}</span>
          </span>
        </div>

        {!level.modulesConfirmed && (
          <p className="sd-notice">
            Diagrama provisional: los módulos, sus horas y su orden se
            publicarán cuando estén confirmados.
          </p>
        )}
      </header>

      <StudyFlowDiagram level={level} />

      <nav className="sd-pager" aria-label="Otros niveles">
        {previous ? (
          link(
            `rutas-estudio/${previous.slug}`,
            <>
              <ArrowLeft size={18} aria-hidden="true" />
              <span>
                <small>Nivel anterior</small>
                {previous.name}
              </span>
            </>,
            'sd-pager-link is-previous'
          )
        ) : <span />}

        {next && link(
          `rutas-estudio/${next.slug}`,
          <>
            <span>
              <small>Nivel siguiente</small>
              {next.name}
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </>,
          'sd-pager-link is-next'
        )}
      </nav>
    </main>
  );
}
