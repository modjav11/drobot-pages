import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';

import Drone from './Drone';
import ErrorBoundary from './ErrorBoundary';

/**
 * Escena 3D del dron (Canvas de React Three Fiber).
 *
 * Fase 11: se trasladó sin cambios desde App.jsx para cargarla de forma
 * diferida (React.lazy). Así Three.js, R3F, drei y el modelo solo se
 * descargan cuando Inicio se muestra por primera vez. Después permanece
 * montada: fuera de Inicio se oculta y deja de renderizar, como antes.
 */
export default function DroneStage({ showDrone, reducedMotion }) {
  return (
    /* El Canvas fijo se dibuja sobre los fondos de las secciones para que
       el dron destaque en sus escenarios; no intercepta el puntero.
       La barra (z 20) y el marco blanco (z 15) quedan por encima.
       Fuera de Inicio se oculta y deja de renderizar sin desmontarse. */
    <div
      className="canvas-shell"
      aria-hidden="true"
      style={{
        pointerEvents: 'none',
        zIndex: 5,
        visibility: showDrone ? 'visible' : 'hidden',
      }}
    >
      <ErrorBoundary fallback={null}>
        {/* R3F envuelve el canvas en un div con pointer-events: auto en
            línea, que anula el "none" heredado del contenedor. Como el
            Canvas está sobre el contenido, se fuerza aquí para que no
            bloquee los clics. La escena no usa eventos de puntero 3D. */}
        <Canvas
          style={{ pointerEvents: 'none' }}
          frameloop={showDrone ? 'always' : 'never'}
          camera={{
            position: [0, 0, 8],
            fov: 38,
          }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            alpha: true,
          }}
          resize={{
            scroll: false,
            debounce: {
              resize: 0,
              scroll: 0,
            },
          }}
          fallback={null}
        >
          <ambientLight intensity={1.5} />

          <directionalLight
            position={[4, 6, 5]}
            intensity={3}
          />

          <directionalLight
            position={[-5, 2, -2]}
            color="#a6cdfa"
            intensity={2}
          />

          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <Drone reducedMotion={reducedMotion} />
            </Suspense>
          </ErrorBoundary>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
