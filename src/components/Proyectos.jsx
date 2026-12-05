import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

import ProjectsGallery from './proyectos/ProjectsGallery';
import { useSavedProjects } from './proyectos/useSavedProjects';
import { Provisional } from './comunidad/shared';
import { hrefFor } from './useHashView';
import { proyectos, publishedProjects } from '../data/proyectos';
import './Proyectos.css';

// Vista Proyectos (#/proyectos): portafolio de proyectos con tutorial
// propio (#/proyectos/:slug). Se abre desde el submenú de Comunidad.
//
// Cuentas de usuario y publicación en línea: pendientes de infraestructura
// (el sitio no tiene backend). Los proyectos se publican en
// data/proyectos.js y, mientras tanto, se reciben mediante Contacto.
export default function Proyectos({ onOpenView }) {
  const titleRef = useRef(null);
  const items = publishedProjects();
  const { saved, toggle, available } = useSavedProjects();

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="projects-view" aria-labelledby="pj-title">
      <header className="pj-head">
        <div className="pj-topbar">
          <a
            className="pj-back"
            href={hrefFor('comunidad')}
            onClick={event => onOpenView(event, 'comunidad')}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Comunidad
          </a>
        </div>

        <div className="pj-head-grid">
          <div className="pj-head-title-col">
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

      <ProjectsGallery
        items={items}
        onOpenView={onOpenView}
        savedSlugs={saved}
        onToggleSave={toggle}
        saveAvailable={available}
      />

      <aside className="pj-share" aria-labelledby="pj-share-title">
        <div>
          <h2 id="pj-share-title">{proyectos.share.title}</h2>
          <p>{proyectos.share.text}</p>
        </div>

        <a
          className="pj-share-cta"
          href={hrefFor('contacto')}
          onClick={event => onOpenView(event, 'contacto')}
        >
          {proyectos.share.cta}
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </aside>
    </main>
  );
}
