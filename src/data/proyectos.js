// Proyectos de Drobot (#/proyectos). Única fuente de datos de la galería
// (antes comunidad.cases, «Casos de Éxito»).
//
// ESTADO: todavía no hay proyectos documentados para esta galería. Los
// registros son ESPACIOS PROVISIONALES («Proyecto 01», …) y no representan
// trabajos realizados. Para publicar un proyecto basta con completar su
// registro; el componente no necesita cambios.
//
// Campos:
//   id        identificador interno.
//   title     nombre del proyecto (null = «Proyecto NN»).
//   category  categoría confirmada (null = no se muestra).
//   description  descripción (null = «Pendiente de documentación.»).
//   image     ruta de la fotografía en public/ (null = superficie de marca).
//   alt       descripción de la fotografía.
//   date      fecha o año confirmados (null = no se muestra).
//   status    estado confirmado, texto (null = no se muestra).
//   mediaId   identificador del inventario fotográfico.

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
  };
};

export const proyectos = {
  eyebrow: 'DROBOT / PORTAFOLIO',
  title: 'Proyectos',
  // Propuesta de texto, pendiente de ajustar con el inventario definitivo.
  intro:
    'Conoce los proyectos y desarrollos que forman parte del trabajo de Drobot.',
  note: 'Galería en preparación: cada espacio se completará cuando el proyecto esté documentado.',

  items: [1, 2, 3, 4, 5, 6].map(pendingProject),
};

export const pendingProjectText = {
  description: 'Pendiente de documentación.',
};

/** Nombre visible: el título confirmado o «Proyecto NN». */
export const projectTitle = (project, index) =>
  project.title ?? `Proyecto ${String(index + 1).padStart(2, '0')}`;
