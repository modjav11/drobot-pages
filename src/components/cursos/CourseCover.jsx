import { useState } from 'react';
import {
  Bot,
  CircuitBoard,
  CodeXml,
  Cog,
  Cpu,
  Radar,
  Satellite,
  Waypoints,
} from 'lucide-react';

// Superficies de marca para cursos sin portada: tono e icono técnico
// discreto según la posición. No simulan una fotografía ni un tema.
export const COVER_TONES = ['deep', 'blue', 'sky', 'ink'];
const ICONS = [Cpu, CircuitBoard, Radar, CodeXml, Bot, Waypoints, Satellite, Cog];

export const coverTone = index => COVER_TONES[index % COVER_TONES.length];

/**
 * Portada de un curso. Con `course.image` muestra la fotografía; si es null
 * o falla la carga, una superficie de color con la identidad de Drobot.
 */
export default function CourseCover({ course, index, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (course.image && !failed) {
    return (
      <img
        className={`course-cover ${className}`}
        src={course.image}
        alt={course.alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }

  const Icon = ICONS[index % ICONS.length];

  return (
    <span
      className={`course-cover course-surface tone-${coverTone(index)} ${className}`}
      aria-hidden="true"
    >
      <Icon className="course-surface-icon" strokeWidth={0.8} />
      <span className="course-surface-code">{course.code}</span>
    </span>
  );
}
