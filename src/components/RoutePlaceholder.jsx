import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight, Hourglass } from 'lucide-react';

import { hrefFor } from './useHashView';
import './RoutePlaceholder.css';

/**
 * Página provisional para las rutas cuyo contenido se desarrollará en
 * fases posteriores. No presenta cursos, kits, rutas ni proyectos: solo
 * identifica la sección y su estado.
 *
 * - section: nombre de la sección (antetítulo).
 * - title, description: encabezado de la página.
 * - pending: texto del indicador de contenido pendiente.
 * - links: accesos internos [{ path, label, note? }] (rutas ya previstas).
 * - back: enlace de regreso { path, label }.
 * - onOpenView(event, path): navegación interna de la SPA.
 */
export default function RoutePlaceholder({
  section,
  title,
  description,
  pending = 'Contenido en preparación',
  links = [],
  back = null,
  onOpenView,
}) {
  const titleRef = useRef(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="route-placeholder" aria-labelledby="rp-title">
      <div className="rp-inner">
        {back && (
          <a
            className="rp-back"
            href={hrefFor(back.path)}
            onClick={event => onOpenView(event, back.path)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            {back.label}
          </a>
        )}

        <p className="eyebrow rp-eyebrow">DROBOT / {section}</p>

        <h1 id="rp-title" ref={titleRef} tabIndex={-1}>
          {title}
        </h1>

        {description && <p className="rp-description">{description}</p>}

        <p className="rp-status">
          <Hourglass size={16} aria-hidden="true" />
          {pending}
        </p>

        {links.length > 0 && (
          <ul className="rp-links">
            {links.map((link, index) => (
              <li key={link.path}>
                <a
                  className="rp-link"
                  href={hrefFor(link.path)}
                  onClick={event => onOpenView(event, link.path)}
                >
                  <span className="rp-link-number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="rp-link-label">{link.label}</span>
                  {link.note && (
                    <span className="rp-link-note">{link.note}</span>
                  )}
                  <ArrowUpRight
                    className="rp-link-arrow"
                    size={20}
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <span className="rp-mark" aria-hidden="true" />
    </main>
  );
}
