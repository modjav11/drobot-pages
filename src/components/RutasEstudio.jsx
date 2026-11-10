import { useEffect, useRef } from 'react';
import { MousePointerClick } from 'lucide-react';

import LevelRoadmap from './routes/LevelRoadmap';
import { Provisional } from './comunidad/shared';
import { rutasEstudio } from '../data/rutasEstudio';
import './RutasEstudio.css';

// Vista Rutas de estudio (#/rutas-estudio): la ruta de insignias con los
// cuatro niveles. Cada insignia abre #/rutas-estudio/:nivel.
export default function RutasEstudio({ onOpenView }) {
  const titleRef = useRef(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="study-routes" aria-labelledby="sr-title">
      <header className="sr-head">
        <p className="eyebrow">{rutasEstudio.eyebrow}</p>

        <h1 id="sr-title" ref={titleRef} tabIndex={-1}>
          {rutasEstudio.title}
        </h1>

        <p className="sr-intro">
          {rutasEstudio.intro} <Provisional />
        </p>

        <p className="sr-note">{rutasEstudio.note}</p>

        <p className="sr-hint">
          <MousePointerClick size={18} aria-hidden="true" />
          {rutasEstudio.hint}
        </p>
      </header>

      <LevelRoadmap levels={rutasEstudio.levels} onOpenView={onOpenView} />
    </main>
  );
}
