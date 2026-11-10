import { ArrowUpRight, Minus } from 'lucide-react';

import CourseCover from './CourseCover';
import CourseStatus, { courseFacts } from './CourseStatus';
import { pendingText } from '../../data/cursos';

/**
 * Tarjeta del catálogo. Ratón: hover (zoom, elevación y capa con más
 * información). Toque, Enter o Espacio: la misma capa se abre y se cierra
 * con el botón, que comunica su estado con aria-expanded.
 */
export default function CourseCard({ course, index, open, onToggle }) {
  const facts = courseFacts(course);
  const title = course.title ?? pendingText.title;
  const moreId = `course-more-${course.id}`;

  return (
    <article className={`course-card${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="course-card-trigger"
        aria-expanded={open}
        aria-controls={moreId}
        onClick={onToggle}
      >
        <span className="course-card-media">
          <CourseCover course={course} index={index} />
          <CourseStatus status={course.status} className="course-card-status" />
        </span>

        <span className="course-card-body">
          <span className="course-card-code">{course.code}</span>
          <span className="course-card-title">{title}</span>
          <span className="course-card-text">
            {course.description ?? pendingText.description}
          </span>

          {facts.length > 0 && (
            <span className="course-card-facts">
              {facts.map(fact => (
                <span key={fact.key}>
                  {fact.label}: {fact.value}
                </span>
              ))}
            </span>
          )}
        </span>

        {/* Capa con información adicional (hover, toque o teclado). */}
        <span id={moreId} className="course-card-more">
          <span className="course-card-more-title">{title}</span>

          <span className="course-card-more-text">
            {course.description ??
              'El temario, el nivel y la duración se publicarán cuando el curso esté confirmado.'}
          </span>

          {facts.length > 0 && (
            <span className="course-card-more-facts">
              {facts.map(fact => (
                <span key={fact.key}>
                  <small>{fact.label}</small>
                  {fact.value}
                </span>
              ))}
            </span>
          )}

          <span className="course-card-more-cta">
            {open ? (
              <>
                Cerrar
                <Minus size={16} aria-hidden="true" />
              </>
            ) : (
              <>
                Conocer más
                <ArrowUpRight size={16} aria-hidden="true" />
              </>
            )}
          </span>
        </span>
      </button>
    </article>
  );
}
