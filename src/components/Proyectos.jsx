import { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';

import ProjectsGallery from './proyectos/ProjectsGallery';
import { Provisional } from './comunidad/shared';
import { hrefFor } from './useHashView';
import { proyectos } from '../data/proyectos';
import './Proyectos.css';

// Vista Proyectos (#/proyectos): portafolio con la galería trasladada de
// Comunidad («Casos de Éxito»). Se abre desde el submenú de Comunidad.
export default function Proyectos({ onOpenView }) {
  const titleRef = useRef(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="projects-view" aria-labelledby="pj-title">
      <header className="pj-head">
        <a
          className="pj-back"
          href={hrefFor('comunidad')}
          onClick={event => onOpenView(event, 'comunidad')}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Comunidad
        </a>

        <div className="pj-head-grid">
          <div>
            <p className="eyebrow pj-eyebrow">{proyectos.eyebrow}</p>

            <h1 id="pj-title" ref={titleRef} tabIndex={-1}>
              {proyectos.title}
            </h1>
          </div>

          <div className="pj-head-copy">
            <p className="pj-intro">
              {proyectos.intro} <Provisional />
            </p>
            <p className="pj-note">{proyectos.note}</p>
          </div>
        </div>
      </header>

      <ProjectsGallery items={proyectos.items} />
    </main>
  );
}
