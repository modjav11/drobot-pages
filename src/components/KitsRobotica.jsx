import { useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  Images,
  PackageOpen,
  Ruler,
  Tag,
} from 'lucide-react';

import KitCard from './kits/KitCard';
import { Provisional } from './comunidad/shared';
import { hrefFor } from './useHashView';
import { kitsRobotica, publishedKits } from '../data/kitsRobotica';
import './KitsRobotica.css';

const SHEET_ICONS = [Images, PackageOpen, Ruler, Tag];

/** Ilustración técnica de la portada (dibujo de líneas; no es un producto). */
function Blueprint() {
  return (
    <svg
      className="kr-blueprint"
      viewBox="0 0 480 360"
      focusable="false"
      aria-hidden="true"
    >
      {/* Placa base */}
      <rect x="110" y="120" width="260" height="150" rx="14" className="is-strong" />
      <rect x="128" y="138" width="224" height="114" rx="8" />
      {/* Microcontrolador y pistas */}
      <rect x="205" y="160" width="70" height="70" rx="6" className="is-accent" />
      <rect x="225" y="180" width="30" height="30" rx="3" />
      {[172, 187, 202, 217].map(y => (
        <g key={y}>
          <line x1="190" y1={y} x2="205" y2={y} />
          <line x1="275" y1={y} x2="290" y2={y} />
        </g>
      ))}
      <path d="M150 160 H180 V195 H190" />
      <path d="M330 160 H300 V230 H290" />
      <path d="M150 235 H205" />
      <circle cx="150" cy="160" r="4" className="is-dot" />
      <circle cx="330" cy="160" r="4" className="is-dot" />
      <circle cx="150" cy="235" r="4" className="is-dot" />
      {/* Ruedas */}
      <rect x="70" y="140" width="34" height="110" rx="12" />
      <rect x="376" y="140" width="34" height="110" rx="12" />
      {/* Sensor frontal */}
      <rect x="200" y="84" width="80" height="30" rx="6" />
      <circle cx="222" cy="99" r="9" />
      <circle cx="258" cy="99" r="9" />
      {/* Cotas */}
      <path d="M110 300 V310 H370 V300" className="is-faint" />
      <path d="M430 120 H440 V270 H430" className="is-faint" />
      <path d="M40 60 H120 M40 60 V100" className="is-faint" />
      <circle cx="420" cy="62" r="22" className="is-faint" />
      <path d="M408 62 H432 M420 50 V74" className="is-faint" />
    </svg>
  );
}

// Vista Kits de robótica (#/kits-robotica): portada y catálogo.
export default function KitsRobotica({ onOpenView }) {
  const titleRef = useRef(null);
  const { hero, catalog } = kitsRobotica;
  const kits = publishedKits();

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const toContact = event => onOpenView(event, 'contacto');

  return (
    <main className="kits-view" aria-labelledby="kr-title">
      <header className="kr-hero">
        <div className="kr-hero-copy">
          <p className="eyebrow">{hero.eyebrow}</p>

          <h1 id="kr-title" ref={titleRef} tabIndex={-1}>
            {hero.title}
          </h1>

          <p className="kr-intro">
            {hero.intro} <Provisional />
          </p>

          <div className="kr-source">
            <span className="kr-source-label">Línea de producto</span>
            <p>
              <strong>{hero.sourceTitle}</strong>
              {hero.sourceText}
            </p>
          </div>
        </div>

        <div className="kr-hero-visual">
          <Blueprint />
          <p className="kr-hero-caption" aria-hidden="true">
            <span>DROBOT</span> INGENIERÍA · EXPERIMENTACIÓN · APRENDIZAJE
          </p>
        </div>
      </header>

      <section className="kr-catalog" aria-labelledby="kr-catalog-title">
        <header className="kr-catalog-head">
          <p className="eyebrow">{catalog.eyebrow}</p>
          <h2 id="kr-catalog-title">{catalog.title}</h2>
        </header>

        {kits.length > 0 ? (
          <ul className="kr-grid">
            {kits.map(kit => (
              <li key={kit.id}>
                <KitCard kit={kit} onOpenView={onOpenView} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="kr-empty">
            <div className="kr-empty-copy">
              <p className="kr-empty-kicker">EN PREPARACIÓN</p>
              <h3>{catalog.emptyTitle}</h3>
              <p>{catalog.emptyText}</p>

              <a
                className="kr-empty-cta"
                href={hrefFor('contacto')}
                onClick={toContact}
              >
                Solicitar información
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>

            <div className="kr-empty-sheet">
              <p className="kr-empty-sheet-title">Cada ficha incluirá</p>
              <ul>
                {catalog.sheet.map((item, index) => {
                  const Icon = SHEET_ICONS[index] ?? Images;

                  return (
                    <li key={item}>
                      <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                      {item}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
