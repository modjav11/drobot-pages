import { useEffect, useRef } from 'react';
import { Award, BadgeCheck, Clock3, ShieldCheck } from 'lucide-react';

import { AcademyCrumbs } from './Academia';
import { certificaciones } from '../data/academia';
import './Certificaciones.css';

const { eyebrow, title, intro, status, slots, badges, items } = certificaciones;
const SLOT_ICONS = [BadgeCheck, Award, ShieldCheck];
const pad = number => String(number).padStart(2, '0');

/** Certificación publicada (data/academia.js → certificaciones.items). */
function CertificationCard({ item }) {
  return (
    <article className="ce-card">
      {item.logo ? (
        <img
          className="ce-card-logo"
          src={item.logo}
          alt={item.alt}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className="ce-card-mark" aria-hidden="true">
          <BadgeCheck strokeWidth={1.2} />
        </span>
      )}

      <h3>{item.title}</h3>
      {item.issuer && <p className="ce-card-issuer">{item.issuer}</p>}
      {item.description && <p className="ce-card-text">{item.description}</p>}
    </article>
  );
}

/** Espacio reservado: no representa ninguna certificación. */
function CertificationSlot({ index }) {
  const Icon = SLOT_ICONS[index % SLOT_ICONS.length];

  return (
    <div className="ce-slot">
      <span className="ce-slot-seal" aria-hidden="true">
        <Icon strokeWidth={1} />
      </span>

      <span className="ce-slot-code" aria-hidden="true">
        CERT-{pad(index + 1)}
      </span>

      <p className="ce-slot-label">{slots.label}</p>

      <span className="ce-slot-lines" aria-hidden="true">
        <span />
        <span />
      </span>
    </div>
  );
}

// Vista Certificaciones (#/academia/certificaciones). Mientras `items`
// esté vacío solo muestra el estado y espacios reservados.
export default function Certificaciones({ onOpenView }) {
  const titleRef = useRef(null);
  const hasItems = items.length > 0;

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="certifications" aria-labelledby="ce-title">
      <header className="ce-head">
        <div className="ce-head-copy">
          <AcademyCrumbs current={title} onOpenView={onOpenView} />

          <p className="eyebrow">{eyebrow}</p>

          <h1 id="ce-title" ref={titleRef} tabIndex={-1}>
            {title}
          </h1>

          <p className="ce-intro">{intro}</p>

          {!hasItems && (
            <p className="ce-status">
              <Clock3 size={18} aria-hidden="true" />
              {status}
            </p>
          )}
        </div>

        {/* Composición técnica: sello y órbitas, sin logotipos. */}
        <div className="ce-emblem" aria-hidden="true">
          <span className="ce-orbit is-outer" />
          <span className="ce-orbit is-mid" />
          <span className="ce-orbit is-inner" />
          <span className="ce-emblem-core">
            <BadgeCheck strokeWidth={0.9} />
          </span>
          <span className="ce-tick is-n" />
          <span className="ce-tick is-e" />
          <span className="ce-tick is-s" />
          <span className="ce-tick is-w" />
        </div>
      </header>

      <section className="ce-section" aria-labelledby="ce-slots-title">
        <p className="eyebrow">{slots.eyebrow}</p>
        <h2 id="ce-slots-title">{slots.title}</h2>

        {hasItems ? (
          <ul className="ce-grid">
            {items.map(item => (
              <li key={item.id}>
                <CertificationCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="ce-grid">
            {Array.from({ length: slots.count }, (_, index) => (
              <li key={index}>
                <CertificationSlot index={index} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="ce-section" aria-labelledby="ce-badges-title">
        <p className="eyebrow">{badges.eyebrow}</p>
        <h2 id="ce-badges-title">{badges.title}</h2>
        <p className="ce-section-note">{badges.note}</p>

        <ul className="ce-badges" aria-hidden="true">
          {Array.from({ length: badges.count }, (_, index) => (
            <li className="ce-badge-slot" key={index}>
              <span>{pad(index + 1)}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
