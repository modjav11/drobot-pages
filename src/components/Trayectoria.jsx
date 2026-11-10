import { useEffect, useRef } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  FlaskConical,
  Leaf,
  Film,
  MapPin,
  Factory,
  Cpu,
} from 'lucide-react';

import { trayectoria } from '../data/trayectoria';
import { content } from '../data/content';
import './Trayectoria.css';

const icons = {
  research: FlaskConical,
  environment: Leaf,
  film: Film,
  territory: MapPin,
  industry: Factory,
  software: Cpu,
};

// Los espacios de fotografía pendiente solo se muestran en desarrollo.
const SHOW_PENDING_MEDIA = import.meta.env.DEV;

function JourneyMedia({ item }) {
  if (item.image) {
    return (
      <figure className="journey-media">
        <img
          src={item.image}
          alt={item.alt}
          loading="lazy"
          decoding="async"
        />
      </figure>
    );
  }

  if (!SHOW_PENDING_MEDIA) return null;

  return (
    <div className="journey-media is-pending">
      <span>Fotografía pendiente</span>
      <strong>
        {item.number} · {item.category}
      </strong>
    </div>
  );
}

export default function Trayectoria({ onBack }) {
  const titleRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    const timeline = timelineRef.current;

    // Al entrar en la vista, el foco pasa al título.
    titleRef.current?.focus({ preventScroll: true });

    let pending = [...timeline.querySelectorAll('.journey-item')];

    timeline.classList.add('is-ready');

    let frame = 0;

    // Usa el scroll del documento. Una tarjeta aparece al cruzar el 88 %
    // inferior de la ventana, también si se saltó con End o la barra.
    function updateProgress() {
      frame = 0;

      const revealLine = window.innerHeight * 0.88;

      pending = pending.filter(item => {
        if (item.getBoundingClientRect().top >= revealLine) return true;

        item.classList.add('is-visible');
        return false;
      });

      const timelineRect = timeline.getBoundingClientRect();
      const readingPosition = window.innerHeight * 0.6;

      let progress =
        (readingPosition - timelineRect.top) /
        Math.max(1, timelineRect.height);

      const page = document.documentElement;
      const atBottom =
        window.scrollY + window.innerHeight >= page.scrollHeight - 4;

      if (atBottom) progress = 1;

      progress = Math.max(0, Math.min(1, progress));

      timeline.style.setProperty(
        '--journey-progress',
        String(progress)
      );
    }

    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });

    const resizeObserver = new ResizeObserver(requestUpdate);
    resizeObserver.observe(timeline);
    resizeObserver.observe(document.documentElement);

    updateProgress();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);

      window.removeEventListener('scroll', requestUpdate);
      timeline.classList.remove('is-ready');
    };
  }, []);

  function startReading() {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const navHeight =
      document.querySelector('.site-header')?.offsetHeight ?? 0;

    const top =
      window.scrollY +
      timelineRef.current.getBoundingClientRect().top -
      navHeight -
      32;

    window.scrollTo({
      top,
      behavior: reduced ? 'instant' : 'smooth',
    });
  }

  return (
    <main
      className="journey-view"
      aria-labelledby="journey-title"
    >
      <div className="journey-intro">
        <p className="journey-eyebrow">
          DRONES · INGENIERÍA · TECNOLOGÍA
        </p>

        <h1
          id="journey-title"
          ref={titleRef}
          tabIndex={-1}
        >
          Una trayectoria.
          <br />
          <span>Muchas perspectivas.</span>
        </h1>

        <p className="journey-intro-copy">
          Conoce los proyectos y áreas de trabajo que forman
          parte de Drobot: de la exploración del territorio
          al desarrollo de soluciones digitales.
        </p>

        <button
          type="button"
          className="journey-start"
          onClick={startReading}
        >
          Explora nuestro recorrido
          <ArrowDown size={20} aria-hidden="true" />
        </button>

        <span className="journey-intro-label" aria-hidden="true">
          01 — {String(trayectoria.length).padStart(2, '0')} / PROYECTOS Y EXPERIENCIA
        </span>
      </div>

      <ol
        ref={timelineRef}
        className="journey-timeline"
        aria-label="Recorrido por proyectos y áreas de Drobot"
      >
        {trayectoria.map(item => {
          const Icon = icons[item.icon];

          return (
            <li className="journey-item" key={item.number}>
              <span className="journey-node" aria-hidden="true">
                {item.number}
              </span>

              <JourneyMedia item={item} />

              <article className="journey-card">
                <div className="journey-card-top">
                  <p className="journey-eyebrow">
                    {item.category}
                  </p>

                  <Icon
                    size={30}
                    strokeWidth={1.3}
                    aria-hidden="true"
                  />
                </div>

                <h2>{item.title}</h2>
                {item.description && (
                  <p className="journey-description">
                    {item.description}
                  </p>
                )}

                <ul className="journey-details">
                  {item.details.map(detail => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>

                <span
                  className="journey-card-number"
                  aria-hidden="true"
                >
                  {item.number}
                </span>
              </article>
            </li>
          );
        })}
      </ol>

      <div className="journey-outro">
        <p className="journey-eyebrow">
          SIGAMOS CONSTRUYENDO
        </p>

        <h2>
          Tu proyecto puede ser
          <br />
          <span>el siguiente capítulo.</span>
        </h2>

        <a
          className="journey-cta"
          href={content.socials.instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          Hablemos de tu idea
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>

        <button
          type="button"
          className="journey-return"
          onClick={onBack}
        >
          Regresar a Drobot
        </button>
      </div>
    </main>
  );
}
