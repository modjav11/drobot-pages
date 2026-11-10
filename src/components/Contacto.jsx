import { useEffect, useRef } from 'react';

import { content } from '../data/content';
import ContactForm from './ContactForm';
import './Contacto.css';

// Las etiquetas de fotografía pendiente solo se muestran en desarrollo.
const SHOW_PENDING_MEDIA = import.meta.env.DEV;

const data = content.contact;

/**
 * Panel fotográfico. Con `media.image` muestra la fotografía original con
 * tratamiento azul; sin ella, una superficie de marca que no simula una foto.
 */
function ContactMedia({ media }) {
  return (
    <div className="ct-media">
      {media.image ? (
        <img
          className="ct-media-photo"
          src={media.image}
          alt={media.alt}
          decoding="async"
        />
      ) : (
        <div className="ct-media-surface" aria-hidden="true">
          <svg
            className="ct-media-drawing"
            viewBox="0 0 400 400"
            preserveAspectRatio="xMidYMid slice"
            focusable="false"
          >
            <circle cx="200" cy="200" r="150" />
            <circle cx="200" cy="200" r="104" />
            <circle cx="200" cy="200" r="58" className="is-accent" />
            <line x1="200" y1="20" x2="200" y2="380" />
            <line x1="20" y1="200" x2="380" y2="200" />
            <line x1="94" y1="94" x2="306" y2="306" className="is-faint" />
            <line x1="306" y1="94" x2="94" y2="306" className="is-faint" />
            <rect x="188" y="188" width="24" height="24" className="is-accent" />
          </svg>

          {SHOW_PENDING_MEDIA && (
            <span className="ct-media-pending">
              Fotografía pendiente · {media.id}
            </span>
          )}
        </div>
      )}

      {/* Textos secundarios sobre la imagen. */}
      <div className="ct-media-copy">
        <p className="ct-media-kicker">{media.kicker}</p>
        <p className="ct-media-caption">{media.caption}</p>
      </div>
    </div>
  );
}

// Vista Contacto (#/contacto).
export default function Contacto({ active = true }) {
  const titleRef = useRef(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    if (active) titleRef.current?.focus({ preventScroll: true });
  }, [active]);

  return (
    <main
      className="contact-view"
      aria-labelledby="ct-title"
      hidden={!active}
    >
      <ContactMedia media={data.media} />

      <div className="ct-panel">
        <div className="ct-panel-inner">
          <p className="eyebrow ct-eyebrow">{data.eyebrow}</p>

          <h1 id="ct-title" ref={titleRef} tabIndex={-1}>
            {data.title}
          </h1>

          <p className="ct-intro">{data.intro}</p>

          <ContactForm />
        </div>
      </div>
    </main>
  );
}
