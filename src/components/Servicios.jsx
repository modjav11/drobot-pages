import { Fragment, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Minus,
  MousePointerClick,
  Plus,
  Settings,
  X,
} from 'lucide-react';

import { content } from '../data/content';
import { serviceIcons } from './serviceIcons';
import './Servicios.css';

// Los espacios de fotografía pendiente solo se identifican en desarrollo.
const SHOW_PENDING_MEDIA = import.meta.env.DEV;

// Por debajo de este ancho la descripción ampliada se abre bajo la tarjeta
// seleccionada; por encima ocupa un panel lateral fijo.
const COMPACT_QUERY = '(max-width: 1199px)';

// Composición del mosaico (ver Servicios.css) y tono de la superficie de
// marca que se muestra mientras no hay fotografía. Mismo orden que los datos.
const TILES = [
  { layout: 'feature', tone: 'deep' },
  { layout: 'tall', tone: 'ice' },
  { layout: 'tall', tone: 'blue' },
  { layout: 'wide', tone: 'deep' },
  { layout: 'small', tone: 'ice' },
  { layout: 'small', tone: 'blue' },
  { layout: 'panorama', tone: 'deep' },
];

const services = content.services;
const pad = value => String(value).padStart(2, '0');

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches
  );

  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);

    list.addEventListener('change', update);

    return () => list.removeEventListener('change', update);
  }, [query]);

  return matches;
}

function ServiceMedia({ service, index }) {
  if (service.image) {
    return (
      <img
        className="svc-media"
        src={service.image}
        alt={service.alt}
        loading="lazy"
        decoding="async"
      />
    );
  }

  // Superficie de marca: no simula una fotografía.
  const Icon = serviceIcons[index] || Settings;

  return (
    <div className="svc-media svc-surface" aria-hidden="true">
      <Icon className="svc-surface-icon" strokeWidth={0.9} />

      {SHOW_PENDING_MEDIA && (
        <span className="svc-pending">
          Fotografía pendiente · S-{pad(index + 1)}
        </span>
      )}
    </div>
  );
}

function ServiceDetail({
  index,
  compact,
  panelRef,
  onSelect,
  onNavigate,
}) {
  if (index === null) {
    return (
      <div className="svc-detail is-empty">
        <MousePointerClick
          className="svc-detail-icon"
          strokeWidth={1.2}
          aria-hidden="true"
        />
        <p className="eyebrow">CATÁLOGO</p>
        <p className="svc-detail-text">
          Selecciona un producto de la galería para ver su
          descripción completa.
        </p>
      </div>
    );
  }

  const service = services[index];
  const Icon = serviceIcons[index] || Settings;
  const count = services.length;

  return (
    <section
      ref={panelRef}
      id="svc-detail"
      className="svc-detail"
      aria-labelledby="svc-detail-title"
      aria-live="polite"
    >
      <div className="svc-detail-top">
        <Icon
          className="svc-detail-icon"
          strokeWidth={1.2}
          aria-hidden="true"
        />

        {compact && (
          <button
            type="button"
            className="svc-detail-round"
            aria-label="Cerrar la descripción"
            onClick={() => onSelect(null)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="eyebrow">
        PRODUCTO {pad(index + 1)} / {pad(count)}
      </p>

      <h2 id="svc-detail-title">{service.title}</h2>

      <p className="svc-detail-text">{service.description}</p>

      <div className="svc-detail-actions">
        <a
          className="svc-detail-cta"
          href="#/contacto"
          onClick={event => onNavigate(event, 'contacto')}
        >
          Hablemos de este producto
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>

        {!compact && (
          <div className="svc-detail-nav">
            <button
              type="button"
              className="svc-detail-round"
              aria-label="Producto anterior"
              onClick={() => onSelect((index - 1 + count) % count)}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="svc-detail-round"
              aria-label="Producto siguiente"
              onClick={() => onSelect((index + 1) % count)}
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// Vista Productos (#/productos). Reutiliza la galería de Servicios; los
// datos siguen en content.services (también los usa ContactForm).
export default function Servicios({ onNavigate }) {
  const [selected, setSelected] = useState(null);
  const compact = useMediaQuery(COMPACT_QUERY);

  const titleRef = useRef(null);
  const galleryRef = useRef(null);
  const panelRef = useRef(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  // Aparición escalonada de las tarjetas al desplazarse.
  useEffect(() => {
    const gallery = galleryRef.current;
    const tiles = gallery.querySelectorAll('.svc-tile');

    const observer = new IntersectionObserver(
      entries => {
        entries
          .filter(entry => entry.isIntersecting)
          .forEach((entry, order) => {
            entry.target.style.setProperty(
              '--reveal-delay',
              `${order * 90}ms`
            );
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
      },
      { rootMargin: '0px 0px -8% 0px' }
    );

    gallery.classList.add('is-ready');
    tiles.forEach(tile => observer.observe(tile));

    return () => {
      observer.disconnect();
      gallery.classList.remove('is-ready');
    };
  }, []);

  // En modo compacto, la descripción abierta se desplaza a la vista.
  useEffect(() => {
    if (!compact || selected === null) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    panelRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: reduced ? 'instant' : 'smooth',
    });
  }, [compact, selected]);

  function toggle(index) {
    setSelected(current => (current === index ? null : index));
  }

  const detail = (
    <ServiceDetail
      index={selected}
      compact={compact}
      panelRef={panelRef}
      onSelect={setSelected}
      onNavigate={onNavigate}
    />
  );

  return (
    <main className="services-view" aria-labelledby="svc-title">
      <header className="svc-intro">
        <div className="svc-intro-head">
          <p className="eyebrow">DROBOT / PRODUCTOS</p>

          <h1 id="svc-title" ref={titleRef} tabIndex={-1}>
            Posibilidades
            <br />
            sin límites.
          </h1>
        </div>

        <div className="svc-intro-copy">
          <p>{content.about.description}</p>

          <p className="svc-count">
            <strong>{pad(services.length)}</strong>
            productos
          </p>
        </div>
      </header>

      <div className="svc-layout">
        <div ref={galleryRef} className="svc-gallery">
          {services.map((service, index) => {
            const { layout, tone } = TILES[index] ?? TILES[TILES.length - 1];
            const isSelected = selected === index;

            return (
              <Fragment key={service.title}>
                <article className={`svc-tile is-${layout} tone-${tone}`}>
                  <ServiceMedia service={service} index={index} />

                  <span className="svc-number" aria-hidden="true">
                    {pad(index + 1)}
                  </span>

                  <button
                    type="button"
                    className="svc-trigger"
                    aria-expanded={isSelected}
                    aria-controls="svc-detail"
                    aria-labelledby={`svc-name-${index}`}
                    onClick={() => toggle(index)}
                  >
                    <span id={`svc-name-${index}`} className="svc-title">
                      {service.title}
                    </span>

                    <span className="svc-summary" aria-hidden="true">
                      {service.description}
                    </span>

                    <span className="svc-more" aria-hidden="true">
                      {isSelected ? <Minus /> : <Plus />}
                      {isSelected ? 'Seleccionado' : 'Conocer más'}
                    </span>
                  </button>
                </article>

                {compact && isSelected && detail}
              </Fragment>
            );
          })}
        </div>

        {!compact && <aside className="svc-aside">{detail}</aside>}
      </div>
    </main>
  );
}
