import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

import { MediaSlot } from '../comunidad/shared';
import { hrefFor } from '../useHashView';
import {
  isDocumented,
  paragraphs,
  pendingProjectText,
  projectTitle,
  proyectos,
  publishedProjects,
} from '../../data/proyectos';
import { initials, videoSource } from './projectMedia';
// Comparte el fondo y la tipografía de la vista Proyectos.
import '../Proyectos.css';
import './ProjectDetail.css';

/** Vídeo incrustado (YouTube/Vimeo), archivo propio o enlace externo. */
function ProjectVideo({ video, fallbackTitle }) {
  const source = videoSource(video?.url);

  if (!source) return null;

  const title = video.title || `Vídeo: ${fallbackTitle}`;

  if (source.kind === 'link') {
    return (
      <a
        className="pd-video-link"
        href={source.src}
        target="_blank"
        rel="noopener noreferrer"
      >
        {title}
        <ExternalLink size={15} aria-hidden="true" />
      </a>
    );
  }

  return (
    <figure className="pd-video">
      {source.kind === 'embed' ? (
        <iframe
          src={source.src}
          title={title}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <video src={source.src} controls preload="metadata">
          <a href={source.src}>{title}</a>
        </video>
      )}
      {video.title && <figcaption>{video.title}</figcaption>}
    </figure>
  );
}

/**
 * Fotografías de un paso: una sola se muestra tal cual; varias, como imagen
 * principal y miniaturas (botones con aria-pressed que controlan la imagen
 * principal mediante aria-controls).
 */
function StepImages({ images, stepTitle }) {
  const [active, setActive] = useState(0);
  const mainId = useId();
  const list = images.filter(image => image?.src);

  if (!list.length) return null;

  const current = list[Math.min(active, list.length - 1)];

  return (
    <div className="pd-step-images">
      <figure className="pd-step-main" id={mainId} aria-live="polite">
        <img
          src={current.src}
          alt={current.alt || stepTitle}
          loading="lazy"
          decoding="async"
        />
      </figure>

      {list.length > 1 && (
        <div
          className="pd-step-thumbs"
          role="group"
          aria-label={`Fotografías de ${stepTitle}`}
        >
          {list.map((image, index) => (
            <button
              key={image.src}
              type="button"
              className="pd-step-thumb"
              aria-pressed={index === active}
              aria-controls={mainId}
              aria-label={`Ver fotografía ${index + 1} de ${list.length}`}
              onClick={() => setActive(index)}
            >
              <img src={image.src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Página de un proyecto (#/proyectos/:slug): portada, autor, descripción,
 * vídeo, materiales y pasos del tutorial. Los apartados sin datos se
 * ocultan; un proyecto sin documentar muestra «Tutorial en preparación».
 */
export default function ProjectDetail({ project, onOpenView }) {
  const titleRef = useRef(null);
  const all = publishedProjects();
  const index = all.findIndex(item => item.id === project.id);
  const title = projectTitle(project, index);
  const documented = isDocumented(project);
  const description = paragraphs(project.description);
  const materials = project.materials ?? [];
  const steps = project.steps ?? [];
  const facts = [project.date, project.status].filter(Boolean);
  const previous = index > 0 ? all[index - 1] : null;
  const next = index < all.length - 1 ? all[index + 1] : null;

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const open = path => event => onOpenView(event, path);

  return (
    <main className="projects-view project-detail" aria-labelledby="pd-title">
      <nav className="pd-breadcrumbs" aria-label="Ruta de navegación">
        <ol>
          <li>
            <a href={hrefFor('comunidad')} onClick={open('comunidad')}>
              Comunidad
            </a>
          </li>
          <li aria-hidden="true">
            <ChevronRight size={14} />
          </li>
          <li>
            <a href={hrefFor('proyectos')} onClick={open('proyectos')}>
              Proyectos
            </a>
          </li>
          <li aria-hidden="true">
            <ChevronRight size={14} />
          </li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>

      <header className="pd-hero">
        <div className="pd-cover">
          <MediaSlot
            media={{ ...project, id: project.mediaId }}
            className="pd-cover-media"
            tone="deep"
          />
        </div>

        <div className="pd-intro">
          {project.category && (
            <p className="eyebrow pd-category">{project.category}</p>
          )}

          <h1 id="pd-title" ref={titleRef} tabIndex={-1}>
            {title}
          </h1>

          {project.author && (
            <p className="pd-author">
              {project.authorAvatar ? (
                <img src={project.authorAvatar} alt="" className="pd-avatar" />
              ) : (
                <span className="pd-avatar is-initials" aria-hidden="true">
                  {initials(project.author)}
                </span>
              )}
              <span>
                <small>Autor</small>
                {project.author}
              </span>
            </p>
          )}

          {facts.length > 0 && (
            <p className="pd-facts">{facts.join(' · ')}</p>
          )}

          {description.length > 0 ? (
            description.map(text => (
              <p className="pd-description" key={text}>
                {text}
              </p>
            ))
          ) : (
            <p className="pd-description">{pendingProjectText.description}</p>
          )}
        </div>
      </header>

      {!documented && (
        <section className="pd-pending" aria-labelledby="pd-pending-title">
          <h2 id="pd-pending-title">{pendingProjectText.detailTitle}</h2>
          <p>{pendingProjectText.detailText}</p>
          <a
            className="pj-share-cta"
            href={hrefFor('contacto')}
            onClick={open('contacto')}
          >
            {proyectos.share.cta}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </section>
      )}

      {project.video && (
        <section className="pd-section" aria-label="Vídeo del proyecto">
          <ProjectVideo video={project.video} fallbackTitle={title} />
        </section>
      )}

      {(materials.length > 0 || steps.length > 0) && (
        <div className="pd-body">
          {materials.length > 0 && (
            <section
              className="pd-section pd-materials"
              aria-labelledby="pd-materials-title"
            >
              <h2 id="pd-materials-title">Materiales</h2>

              <ul>
                {materials.map(item => (
                  <li key={item.name}>
                    {item.quantity != null && (
                      <span className="pd-qty">{item.quantity}×</span>
                    )}
                    <span>
                      {item.name}
                      {item.note && <small>{item.note}</small>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {steps.length > 0 && (
            <section
              className="pd-section pd-steps"
              aria-labelledby="pd-steps-title"
            >
              <h2 id="pd-steps-title">Paso a paso</h2>

              <ol>
                {steps.map((step, stepIndex) => {
                  const stepTitle =
                    step.title || `Paso ${stepIndex + 1}`;

                  return (
                    <li className="pd-step" key={`${stepIndex}-${stepTitle}`}>
                      <span className="pd-step-number" aria-hidden="true">
                        {String(stepIndex + 1).padStart(2, '0')}
                      </span>

                      <div className="pd-step-content">
                        <h3>{stepTitle}</h3>

                        {paragraphs(step.text).map(text => (
                          <p key={text}>{text}</p>
                        ))}

                        <StepImages
                          images={step.images ?? []}
                          stepTitle={stepTitle}
                        />

                        {step.video && (
                          <ProjectVideo
                            video={step.video}
                            fallbackTitle={stepTitle}
                          />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
        </div>
      )}

      <nav className="pd-pager" aria-label="Otros proyectos">
        {previous ? (
          <a
            className="pd-pager-link"
            href={hrefFor(`proyectos/${previous.slug}`)}
            onClick={open(`proyectos/${previous.slug}`)}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>
              <small>Anterior</small>
              {projectTitle(previous, index - 1)}
            </span>
          </a>
        ) : (
          <span />
        )}

        <a
          className="pd-pager-all"
          href={hrefFor('proyectos')}
          onClick={open('proyectos')}
        >
          Todos los proyectos
        </a>

        {next ? (
          <a
            className="pd-pager-link is-next"
            href={hrefFor(`proyectos/${next.slug}`)}
            onClick={open(`proyectos/${next.slug}`)}
          >
            <span>
              <small>Siguiente</small>
              {projectTitle(next, index + 1)}
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
