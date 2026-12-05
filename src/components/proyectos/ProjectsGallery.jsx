import { useRef } from 'react';
import { ArrowUpRight, Bookmark } from 'lucide-react';

import { MediaSlot } from '../comunidad/shared';
import { hrefFor } from '../useHashView';
import {
  isDocumented,
  paragraphs,
  pendingProjectText,
  projectTitle,
} from '../../data/proyectos';
import { initials } from './projectMedia';
import './ProjectsGallery.css';

/**
 * Galería de proyectos en cuadrícula (bento). Cada tarjeta tiene un único
 * enlace (el título) que cubre toda la tarjeta y abre el tutorial
 * (#/proyectos/:slug). El botón «Guardar» es un control independiente,
 * encima del enlace, y solo aparece en proyectos documentados.
 *
 * Teclado: Tab recorre tarjetas y botones; ← → Inicio Fin mueven el foco
 * entre los enlaces de las tarjetas.
 */
export default function ProjectsGallery({
  items = [],
  onOpenView,
  savedSlugs = [],
  onToggleSave,
  saveAvailable = true,
}) {
  const linkRefs = useRef([]);
  const featuredIndex = Math.max(
    0,
    items.findIndex(item => item.featured)
  );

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
    linkRefs.current[next]?.focus();
  }

  return (
    <section className="pg-bento-wrap" aria-label="Galería de proyectos">
      <ul className="pg-bento-grid">
        {items.map((item, index) => {
          const title = projectTitle(item, index);
          const documented = isDocumented(item);
          const isFeatured = index === featuredIndex;
          const isSaved = savedSlugs.includes(item.slug);
          const path = `proyectos/${item.slug}`;
          const summary =
            item.excerpt ??
            paragraphs(item.description)[0] ??
            pendingProjectText.description;

          return (
            <li
              key={item.id}
              className={`pg-bento-item${isFeatured ? ' is-featured' : ''}`}
            >
              <article className="pg-bento-card">
                <div className="pg-bento-media">
                  <MediaSlot
                    media={{ ...item, id: item.mediaId }}
                    className="pg-bento-slot"
                    tone="deep"
                  />
                  {item.category && (
                    <span className="pg-bento-category">{item.category}</span>
                  )}
                </div>

                <div className="pg-bento-body">
                  <div className="pg-bento-header">
                    <h2 className="pg-bento-title">
                      <a
                        ref={element => (linkRefs.current[index] = element)}
                        className="pg-bento-link"
                        href={hrefFor(path)}
                        onClick={event => onOpenView(event, path)}
                        onKeyDown={event => handleKeyDown(event, index)}
                      >
                        {title}
                      </a>
                    </h2>

                    {documented && onToggleSave && (
                      <button
                        type="button"
                        className={`pg-bookmark-btn${isSaved ? ' is-active' : ''}`}
                        aria-pressed={isSaved}
                        aria-label={`Guardar ${title} en este navegador`}
                        title={
                          saveAvailable
                            ? isSaved
                              ? 'Guardado en este navegador'
                              : 'Guardar en este navegador'
                            : 'Este navegador no permite guardar'
                        }
                        disabled={!saveAvailable}
                        onClick={() => onToggleSave(item.slug)}
                      >
                        <Bookmark
                          size={18}
                          fill={isSaved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>

                  {item.author && (
                    <p className="pg-bento-author">
                      {item.authorAvatar ? (
                        <img
                          src={item.authorAvatar}
                          alt=""
                          className="pg-author-avatar"
                          loading="lazy"
                        />
                      ) : (
                        <span className="pg-author-fallback" aria-hidden="true">
                          {initials(item.author)}
                        </span>
                      )}
                      <span className="pg-author-name">{item.author}</span>
                    </p>
                  )}

                  <p className="pg-bento-desc">{summary}</p>

                  <span className="pg-bento-more" aria-hidden="true">
                    {documented ? 'Ver tutorial' : 'Ver proyecto'}
                    <ArrowUpRight size={15} />
                  </span>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
