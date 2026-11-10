import { estados } from '../../data/cursos';

/** Etiqueta de estado tomada de los datos (data/cursos.js → estados). */
export default function CourseStatus({ status, className = '' }) {
  const estado = estados[status];

  if (!estado) return null;

  return (
    <span className={`course-status tone-${estado.tone} ${className}`}>
      {estado.label}
    </span>
  );
}

/**
 * Datos confirmados del curso (nivel, duración y precio). Los campos en
 * null no se muestran.
 */
export function courseFacts(course) {
  return [
    course.level && { key: 'level', label: 'Nivel', value: course.level },
    typeof course.hours === 'number' && {
      key: 'hours',
      label: 'Duración',
      value: `${course.hours} h`,
    },
    course.price && { key: 'price', label: 'Precio', value: course.price },
  ].filter(Boolean);
}
