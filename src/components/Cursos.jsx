import { useEffect, useRef, useState } from 'react';

import { AcademyCrumbs } from './Academia';
import CourseCover from './cursos/CourseCover';
import CourseCard from './cursos/CourseCard';
import FeaturedCourses from './cursos/FeaturedCourses';
import { cursos } from '../data/cursos';
import './Cursos.css';

const { hero, featured, catalog, items } = cursos;
const indexOf = course => items.indexOf(course);

// Vista Módulos de Academia (#/academia/modulos; antes #/cursos):
// portada, destacados y catálogo general. La portada de Academia
// (#/academia) solo enlaza aquí; el catálogo no se repite.
export default function Cursos({ onOpenView }) {
  const titleRef = useRef(null);
  const [openId, setOpenId] = useState(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  // Escape cierra la tarjeta abierta.
  useEffect(() => {
    if (!openId) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpenId(null);
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [openId]);

  const featuredCourses = items.filter(course => course.featured);

  return (
    <main className="courses-view" aria-labelledby="cs-title">
      <div className="cs-stage">
        <header className="cs-hero">
          <div className="cs-hero-copy">
            <AcademyCrumbs
              current="Módulos"
              onOpenView={onOpenView}
              tone="dark"
            />

            <p className="eyebrow cs-eyebrow">{hero.eyebrow}</p>

            <h1 id="cs-title" ref={titleRef} tabIndex={-1}>
              {hero.title}
            </h1>

            <p className="cs-hero-text">{hero.description}</p>
            <p className="cs-hero-note">{hero.note}</p>
          </div>

          {/* Composición con las portadas de los destacados. */}
          <div className="cs-hero-covers" aria-hidden="true">
            {featuredCourses.slice(0, 3).map(course => (
              <span className="cs-hero-cover" key={course.id}>
                <CourseCover course={course} index={indexOf(course)} />
              </span>
            ))}
          </div>
        </header>

        <FeaturedCourses
          courses={featuredCourses}
          indexOf={indexOf}
          data={featured}
        />
      </div>

      <section className="cs-catalog" aria-labelledby="cs-catalog-title">
        <header className="cs-catalog-head">
          <p className="eyebrow">{catalog.eyebrow}</p>
          <h2 id="cs-catalog-title">{catalog.title}</h2>
          <p className="cs-catalog-intro">{catalog.intro}</p>
        </header>

        <ul className="cs-grid">
          {items.map((course, index) => (
            <li key={course.id}>
              <CourseCard
                course={course}
                index={index}
                open={openId === course.id}
                onToggle={() =>
                  setOpenId(value => (value === course.id ? null : course.id))
                }
              />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
