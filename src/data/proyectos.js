// Proyectos de Drobot (#/proyectos y #/proyectos/:slug). Única fuente de
// datos de la galería (antes comunidad.cases, «Casos de Éxito») y de las
// páginas de tutorial de cada proyecto.
//
// ESTADO: todavía no hay proyectos documentados para esta galería. Los
// registros son ESPACIOS PROVISIONALES («Proyecto 01», …) y no representan
// trabajos realizados. Para publicar un proyecto basta con completar su
// registro; los componentes no necesitan cambios. No añadir autores,
// métricas ni contenidos sin datos confirmados.
//
// PENDIENTE DE INFRAESTRUCTURA: publicación de proyectos por los propios
// usuarios. El sitio es estático (sin backend ni base de datos), así que
// los proyectos se publican editando este archivo. El acceso a cuentas
// está en la interfaz y necesita VITE_API_AUTH_URL (ver
// components/auth/authService.js). Mientras tanto, la vista invita a enviar
// proyectos mediante Contacto.
//
// Campos (todos opcionales salvo id y slug):
//   id           identificador interno único.
//   slug         fragmento de URL: #/proyectos/<slug>.
//   title        nombre del proyecto (null = «Proyecto NN» y ficha en
//                preparación).
//   category     categoría confirmada (null = no se muestra).
//   excerpt      resumen de la tarjeta (null = se usa description).
//   description  descripción (string o lista de párrafos; null =
//                «Pendiente de documentación.»).
//   image        portada: ruta de la fotografía en public/ (null =
//                superficie de marca).
//   alt          descripción de la portada.
//   author       autor confirmado (null = no se muestra).
//   authorAvatar fotografía del autor en public/ (null = iniciales).
//   date         fecha o año confirmados (null = no se muestra).
//   status       estado confirmado, texto (null = no se muestra).
//   featured     true = tarjeta principal de la galería (la primera
//                marcada; sin ninguna, la primera de la lista).
//   draft        true = no se lista ni tiene página (borrador).
//   number       número del espacio provisional («Proyecto NN»).
//   mediaId      identificador del inventario fotográfico.
//   video        vídeo principal: { url, title }. YouTube y Vimeo se
//                incrustan; .mp4/.webm se reproducen; otro enlace se abre
//                aparte.
//   materials    [{ name, quantity?, note? }] lista de materiales.
//   steps        [{ title, text, images?: [{ src, alt }], video?: { url,
//                title } }] pasos del tutorial, en orden. `text` es un
//                string o una lista de párrafos.

const pendingProject = number => {
  const code = String(number).padStart(2, '0');

  return {
    id: `proyecto-${code}`,
    number,
    slug: `proyecto-${code}`,
    title: null,
    category: null,
    excerpt: null,
    description: null,
    image: null,
    alt: '',
    author: null,
    authorAvatar: null,
    date: null,
    status: null,
    featured: number === 1,
    draft: false,
    mediaId: `P-${code}`,
    video: null,
    materials: [],
    steps: [],
  };
};

export const proyectos = {
  eyebrow: 'DROBOT / PORTAFOLIO',
  title: 'Proyectos',
  // Propuesta de texto, pendiente de ajustar con el inventario definitivo.
  intro:
    'Conoce los proyectos y desarrollos que forman parte del trabajo de Drobot.',
  note: 'Galería en preparación: cada espacio se completará cuando el proyecto esté documentado.',

  // Invitación a compartir proyectos mientras no exista publicación en línea.
  share: {
    title: '¿Construiste algo con Drobot?',
    text: 'Cuéntanos tu proyecto y lo documentamos juntos para publicarlo en esta galería.',
    cta: 'Compartir mi proyecto',
  },

  // Siete espacios: con la tarjeta principal (dos filas) completan
  // exactamente la cuadrícula de escritorio de cuatro columnas (diseño de
  // la rama neto). Con seis quedaría una celda vacía.
  items: [1, 2, 3, 4, 5, 6, 7].map(pendingProject),
};

export const pendingProjectText = {
  description: 'Pendiente de documentación.',
  detailTitle: 'Tutorial en preparación',
  detailText:
    'Estamos documentando este proyecto: fotografías, materiales y el paso a paso para construirlo.',
};

/** Proyectos visibles en la galería y con página propia. */
export const publishedProjects = () =>
  proyectos.items.filter(project => !project.draft);

export const findProject = slug =>
  publishedProjects().find(project => project.slug === slug) ?? null;

/** Un proyecto está documentado cuando tiene título confirmado. */
export const isDocumented = project => Boolean(project?.title);

/**
 * Nombre visible: el título confirmado o «Proyecto NN». NN es el número
 * propio del espacio provisional (estable aunque cambie el orden) o, si no
 * lo tiene, su posición en la lista.
 */
export const projectTitle = (project, index) =>
  project.title ??
  `Proyecto ${String(project.number ?? index + 1).padStart(2, '0')}`;

/** Texto en párrafos: acepta string o lista. */
export const paragraphs = value =>
  (Array.isArray(value) ? value : [value]).filter(Boolean);
