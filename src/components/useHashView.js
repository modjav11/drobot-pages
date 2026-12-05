import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { studyLevels } from '../data/rutasEstudio';
import { publishedKits } from '../data/kitsRobotica';
import { publishedProjects } from '../data/proyectos';

/* ==========================================================
   Router de la SPA (hash). Todo el análisis de rutas vive aquí.

   Rutas canónicas:
     (sin hash)                         Inicio
     #acerca, #servicios, #conectemos…  anclas internas de Inicio
     #/productos                        Productos
     #/kits-robotica[/:producto]        Kits de robótica
     #/academia                         Academia (portada)
     #/academia/modulos                 Módulos de aprendizaje
     #/academia/certificaciones         Certificaciones
     #/rutas-estudio[/:nivel]           Rutas de estudio (área de Academia)
     #/comunidad                        Comunidad
     #/proyectos[/:proyecto]            Proyectos y tutorial de cada uno
     #/contacto                         Contacto

   Redirecciones (replaceState, sin entradas extra en el historial):
     #/servicios  → #/productos
     #/cursos     → #/academia/modulos
     #/nosotros   → Inicio, sección #acerca
     nivel, producto o proyecto desconocido → página padre
     cualquier otra ruta desconocida → Inicio
   ========================================================== */

// Niveles de Rutas de estudio, en orden (datos en data/rutasEstudio.js).
export const STUDY_LEVELS = studyLevels.map(level => ({
  id: level.slug,
  label: level.name,
}));

// Páginas de Academia con ruta propia bajo #/academia/. Rutas de estudio
// conserva su ruta histórica (#/rutas-estudio).
export const ACADEMY_PAGES = ['modulos', 'certificaciones'];

// Vistas con hash propio. `param` define una subruta opcional y `values`
// devuelve sus valores válidos (se consulta en cada análisis).
const VIEWS = {
  productos: {},
  'kits-robotica': {
    param: 'product',
    values: () => publishedKits().map(kit => kit.slug),
  },
  academia: {
    param: 'page',
    values: () => ACADEMY_PAGES,
  },
  'rutas-estudio': {
    param: 'level',
    values: () => STUDY_LEVELS.map(level => level.id),
  },
  comunidad: {},
  proyectos: {
    param: 'project',
    values: () => publishedProjects().map(project => project.slug),
  },
  contacto: {},
};

// Rutas antiguas: destino y, para Inicio, la sección a mostrar.
const LEGACY = {
  servicios: { path: 'productos' },
  cursos: { path: 'academia/modulos' },
  nosotros: { path: 'home', section: 'acerca' },
};

const HOME = {
  view: 'home',
  level: null,
  product: null,
  page: null,
  project: null,
};

/** Ruta → clave comparable («rutas-estudio/secundaria»). */
export function routePath(route) {
  if (route.view === 'home') return 'home';

  const param = VIEWS[route.view]?.param;
  const value = param ? route[param] : null;

  return value ? `${route.view}/${value}` : route.view;
}

/** Ruta interna («productos», «rutas-estudio/secundaria») → href. */
export function hrefFor(path) {
  return path === 'home' ? '#inicio' : `#/${path}`;
}

function homeUrl(section = null) {
  const base = window.location.pathname + window.location.search;

  return section ? `${base}#${section}` : base;
}

function urlFor(route) {
  return route.view === 'home' ? homeUrl() : hrefFor(routePath(route));
}

/**
 * Analiza una ruta interna (sin «#/»). Devuelve la ruta resultante y, si
 * la entrada no es canónica, `redirect` con la URL correcta y `section`
 * cuando la redirección lleva a una sección de Inicio.
 */
export function parsePath(path) {
  const segments = path.split('/').filter(Boolean);
  const [name, value, ...rest] = segments;

  if (!name || name === 'home') return { route: HOME };

  const legacy = LEGACY[name];

  if (legacy) {
    const target = parsePath(legacy.path).route;

    return {
      route: target,
      section: legacy.section ?? null,
      redirect: target.view === 'home'
        ? homeUrl(legacy.section)
        : urlFor(target),
    };
  }

  const config = VIEWS[name];

  if (!config) return { route: HOME, redirect: homeUrl() };

  const route = { ...HOME, view: name };
  const valid =
    rest.length === 0 &&
    (value === undefined ||
      (config.param && config.values().includes(value)));

  if (value !== undefined && valid) route[config.param] = value;

  return valid ? { route } : { route, redirect: urlFor(route) };
}

/** Analiza el hash actual. Las anclas simples (#acerca) son Inicio. */
export function parseHash(hash) {
  if (!hash.startsWith('#/')) return { route: HOME };

  let path = hash.slice(2);

  try {
    path = decodeURIComponent(path);
  } catch {
    // Hash mal formado: se trata como ruta desconocida.
  }

  return parsePath(path);
}

function readLocation() {
  const result = parseHash(window.location.hash);

  if (result.redirect) {
    history.replaceState(history.state, '', result.redirect);
  }

  return result;
}

function revealSection(id) {
  const section = document.getElementById(id);

  if (!section) return false;

  section.scrollIntoView({ behavior: 'instant', block: 'start' });
  section.focus({ preventScroll: true });

  return true;
}

export function useHashView() {
  // La primera lectura aplica también las redirecciones de la carga inicial.
  const [initial] = useState(readLocation);
  const [route, setRoute] = useState(initial.route);

  const current = useRef(initial.route);
  const mounted = useRef(false);
  const homeState = useRef({ scroll: 0, focus: null });
  const targetSection = useRef(null);

  const change = useCallback((next, section = null) => {
    if (routePath(next) === routePath(current.current)) {
      // Misma vista: solo se atiende la sección pedida (p. ej. #/nosotros
      // escrito a mano estando ya en Inicio).
      if (section && next.view === 'home') revealSection(section);
      return;
    }

    targetSection.current = section;

    // Se guarda antes de ocultar Inicio, cuando la medida aún es válida.
    if (current.current.view === 'home') {
      homeState.current = {
        scroll: window.scrollY,
        focus: document.activeElement,
      };
    }

    current.current = next;
    setRoute(next);
  }, []);

  // Atrás, Adelante y cambios manuales de la URL.
  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    const update = () => {
      const { route: next, section } = readLocation();

      change(next, section);
    };

    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);

    return () => {
      history.scrollRestoration = previous;
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
    };
  }, [change]);

  // Carga directa de una ruta antigua que apunta a una sección de Inicio
  // (#/nosotros). Se espera un fotograma para que el documento ya tenga
  // su altura definitiva.
  useEffect(() => {
    if (!initial.section) return;

    const frame = requestAnimationFrame(() => {
      if (current.current.view === 'home') revealSection(initial.section);
    });

    return () => cancelAnimationFrame(frame);
  }, [initial]);

  /**
   * Navega a una ruta interna: 'home', 'productos',
   * 'rutas-estudio/secundaria'… `sectionId` lleva a una sección de Inicio.
   */
  const goTo = useCallback((path, sectionId = null) => {
    const { route: next } = parsePath(path);

    if (routePath(next) !== routePath(current.current)) {
      history.pushState(null, '', urlFor(next));
    }

    change(next, sectionId);
  }, [change]);

  const key = routePath(route);

  // Se ejecuta con la vista ya visible y antes de pintar.
  useLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }

    if (current.current.view !== 'home') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const section = targetSection.current;

    targetSection.current = null;

    if (section && revealSection(section)) return;

    const { scroll, focus } = homeState.current;

    window.scrollTo({ top: scroll, behavior: 'instant' });

    if (focus instanceof HTMLElement && focus.isConnected) {
      focus.focus({ preventScroll: true });
    }
  }, [key]);

  return { view: route.view, route, goTo };
}
