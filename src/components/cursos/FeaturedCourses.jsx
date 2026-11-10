import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Signal, Tag } from 'lucide-react';

import CourseCover from './CourseCover';
import CourseStatus, { courseFacts } from './CourseStatus';
import { pendingText } from '../../data/cursos';

const pad = value => String(value).padStart(2, '0');

const FACT_ICONS = { level: Signal, hours: Clock, price: Tag };

/**
 * Carrusel manual de cursos destacados (sin autoplay). Desplazamiento
 * nativo con scroll-snap: flechas, puntos, ← → y deslizamiento táctil.
 */
export default function FeaturedCourses({ courses, indexOf, data }) {
  const [active, setActive] = useState(0);
  const viewportRef = useRef(null);
  const count = courses.length;

  // Diapositiva activa: la más cercana al inicio del área visible.
  useEffect(() => {
    const viewport = viewportRef.current;
    let frame = 0;

    function update() {
      frame = 0;

      const slides = [...viewport.children];
      const left = viewport.scrollLeft;
      let nearest = 0;

      slides.forEach((slide, index) => {
        // El visor es position: relative, offsetLeft ya es relativo a él.
        const distance = Math.abs(slide.offsetLeft - left);
        const best = Math.abs(slides[nearest].offsetLeft - left);

        if (distance < best) nearest = index;
      });

      // Al final del recorrido, la última diapositiva queda activa.
      if (left + viewport.clientWidth >= viewport.scrollWidth - 2) {
        nearest = slides.length - 1;
      }

      setActive(nearest);
    }

    function request() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    viewport.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);

    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  function goTo(index) {
    const viewport = viewportRef.current;
    const target = (index + count) % count;
    const slide = viewport.children[target];
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    viewport.scrollTo({
      left: slide.offsetLeft,
      behavior: reduced ? 'instant' : 'smooth',
    });
    setActive(target);
  }

  function handleKeyDown(event) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    event.preventDefault();
    goTo(active + (event.key === 'ArrowRight' ? 1 : -1));
  }

  if (!count) return null;

  return (
    <section className="cf-featured" aria-labelledby="cf-title">
      <div className="cf-head">
        <div>
          <p className="eyebrow cf-eyebrow">{data.eyebrow}</p>
          <h2 id="cf-title">{data.title}</h2>
        </div>

        <div className="cf-controls">
          <button
            type="button"
            className="cf-arrow"
            aria-label="Curso destacado anterior"
            onClick={() => goTo(active - 1)}
            disabled={count < 2}
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>

          <span className="cf-count" aria-live="polite" aria-atomic="true">
            {pad(active + 1)} <small>/ {pad(count)}</small>
          </span>

          <button
            type="button"
            className="cf-arrow"
            aria-label="Curso destacado siguiente"
            onClick={() => goTo(active + 1)}
            disabled={count < 2}
          >
            <ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className="cf-viewport"
        role="region"
        aria-roledescription="carrusel"
        aria-label="Cursos destacados. Usa las flechas izquierda y derecha para desplazarte."
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {courses.map((course, position) => {
          const index = indexOf(course);
          const facts = courseFacts(course);

          return (
            <div
              key={course.id}
              className="cf-slide"
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${position + 1} de ${count}`}
            >
              <article className="cf-card">
                <div className="cf-card-copy">
                  <div className="cf-card-tags">
                    <CourseStatus status={course.status} />
                    <span className="cf-card-code">{course.code}</span>
                  </div>

                  <h3>{course.title ?? pendingText.title}</h3>

                  <p className="cf-card-text">
                    {course.description ?? pendingText.description}
                  </p>

                  {facts.length > 0 && (
                    <ul className="cf-card-facts">
                      {facts.map(fact => {
                        const Icon = FACT_ICONS[fact.key];

                        return (
                          <li key={fact.key}>
                            <Icon size={16} aria-hidden="true" />
                            <span className="sr-only">{fact.label}: </span>
                            {fact.value}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="cf-card-media">
                  <CourseCover course={course} index={index} />
                </div>
              </article>
            </div>
          );
        })}
      </div>

      <div className="cf-dots">
        {courses.map((course, position) => (
          <button
            type="button"
            key={course.id}
            className={position === active ? 'is-active' : ''}
            aria-label={`Ver curso destacado ${position + 1} de ${count}`}
            aria-current={position === active ? 'true' : undefined}
            onClick={() => goTo(position)}
          />
        ))}
      </div>
    </section>
  );
}
