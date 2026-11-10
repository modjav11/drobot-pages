import { useEffect, useRef } from 'react';

import { comunidad } from '../data/comunidad';
import { useReveal } from './comunidad/shared';
import CommunityHero from './comunidad/CommunityHero';
import CommunityWhy from './comunidad/CommunityWhy';
import CommunityLocation from './comunidad/CommunityLocation';
import CommunityEvents from './comunidad/CommunityEvents';
import './Comunidad.css';

// Vista Comunidad (#/comunidad). Contenido provisional en data/comunidad.js.
// Fase 9C: la Ruta de Insignias pasó a Rutas de estudio
// (routes/LevelRoadmap.jsx). «Forma parte de nuestro crecimiento» y «Una
// visión hacia el futuro» se retiraron de la vista; sus componentes y datos
// (BadgeRoadmap, CommunityGrowth, CommunityFuture, comunidad.roadmap,
// .growth y .future) se conservan sin uso hasta la limpieza final.
// Fase 9D: Casos de Éxito pasó a Proyectos (proyectos/ProjectsGallery.jsx,
// datos en data/proyectos.js). CommunitySuccessStories se conserva sin uso.
// La vista queda con: encabezado, ¿Por qué hacemos esto?, ¿Dónde nos
// encontramos? y Competencias y conferencias.
export default function Comunidad({ onNavigate }) {
  const rootRef = useRef(null);
  const titleRef = useRef(null);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  useReveal(rootRef);

  return (
    <main
      ref={rootRef}
      className="community-view"
      aria-labelledby="cm-title"
    >
      <CommunityHero data={comunidad.hero} ref={titleRef} />
      <CommunityWhy data={comunidad.why} />
      <CommunityLocation data={comunidad.location} />
      <CommunityEvents data={comunidad.events} />
    </main>
  );
}
