// Proyectos de Drobot (#/proyectos). Única fuente de datos de la galería
// (antes comunidad.cases, «Casos de Éxito»).
//
// Soporta datos locales provisionales, edición en localStorage y carga
// desde API/BD cuando se define VITE_API_PROYECTOS_URL.

const pendingProject = number => {
  const code = String(number).padStart(2, '0');

  return {
    id: `proyecto-${code}`,
    title: null,
    category: null,
    description: null,
    image: null,
    alt: '',
    date: null,
    status: null,
    mediaId: `P-${code}`,
    author: 'Drobot Dev Team',
    authorAvatar: null,
    views: 18 + number * 2,
    bookmarked: false,
    featured: number === 1,
  };
};

export const proyectos = {
  eyebrow: 'DROBOT / PORTAFOLIO',
  title: 'Proyectos',
  intro:
    'Conoce los proyectos y desarrollos que forman parte del trabajo de Drobot.',
  note: 'Galería en preparación: cada espacio se completará cuando el proyecto esté documentado.',

  items: [1, 2, 3, 4, 5, 6, 7].map(pendingProject),
};

export const pendingProjectText = {
  description: 'Pendiente de documentación.',
};

/** Nombre visible: el título confirmado o «Proyecto NN». */
export const projectTitle = (project, index) =>
  project.title ?? `Proyecto ${String(index + 1).padStart(2, '0')}`;