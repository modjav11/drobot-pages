import { lazy, Suspense, useEffect, useState } from 'react';
import Overlay from './components/Overlay';
import ErrorBoundary from './components/ErrorBoundary';
import { parseHash, useHashView } from './components/useHashView';

// Three.js, React Three Fiber, drei y el modelo viven en este fragmento
// diferido: las vistas que no son Inicio no los descargan.
const loadDroneStage = () => import('./components/DroneStage');

// Si la visita empieza en Inicio, el fragmento se pide ya, en paralelo al
// primer render (import() reutiliza la misma petición después).
if (parseHash(window.location.hash).route.view === 'home') loadDroneStage();

const DroneStage = lazy(loadDroneStage);

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const query = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const update = () => setReduced(query.matches);

    query.addEventListener('change', update);

    return () => query.removeEventListener('change', update);
  }, []);

  return reduced;
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const { view, route, goTo } = useHashView();
  const showDrone = view === 'home';

  // La escena se solicita la primera vez que Inicio está visible y no se
  // desmonta después (conserva el estado y no vuelve a descargarse).
  const [droneRequested, setDroneRequested] = useState(showDrone);

  if (showDrone && !droneRequested) setDroneRequested(true);

  useEffect(() => {
    const elements = [
      document.documentElement,
      document.body,
      document.getElementById('root'),
    ];

    const previousStyles = elements.map(element =>
      element.getAttribute('style')
    );

    // La página utiliza el desplazamiento normal del navegador.
    elements.forEach(element => {
      element.style.height = 'auto';
      element.style.minHeight = '100%';
      element.style.overflow = 'visible';
    });

    return () => {
      elements.forEach((element, index) => {
        const previous = previousStyles[index];

        if (previous === null) {
          element.removeAttribute('style');
        } else {
          element.setAttribute('style', previous);
        }
      });
    };
  }, []);

  return (
    <>
      {/* Escena 3D del dron, diferida (Fase 11): se descarga la primera vez
          que se muestra Inicio y después permanece montada. Si su carga
          falla, el sitio sigue funcionando sin el dron. */}
      {droneRequested && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <DroneStage
              showDrone={showDrone}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* El contenido se desplaza independientemente del Canvas.
          Sin z-index propio, para no crear un contexto de apilamiento
          que dejaría la barra por debajo del dron. */}
      <div
        style={{
          position: 'relative',
        }}
      >
        <Overlay
          view={view}
          route={route}
          goTo={goTo}
          reducedMotion={reducedMotion}
        />
      </div>
    </>
  );
}